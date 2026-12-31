import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25MB hard cap

export function handleRoute(handler: (req: any, res: any) => Promise<any>) {
  return async function (request: NextRequest, context?: any) {
    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientIp =
      forwardedFor?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      '';

    const req: any = {
      method: request.method,
      url: request.url,
      ip: clientIp,
      headers: {},
      cookies: {},
      query: {},
      params: {},
      body: {},
      file: null,
      get(name: string) {
        return request.headers.get(name) || undefined;
      },
    };

    request.headers.forEach((val, key) => {
      req.headers[key.toLowerCase()] = val;
    });

    request.cookies.getAll().forEach((c) => {
      req.cookies[c.name] = c.value;
    });

    request.nextUrl.searchParams.forEach((val, key) => {
      req.query[key] = val;
    });

    if (context?.params) {
      req.params = context.params instanceof Promise ? await context.params : context.params;
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const contentLength = Number(request.headers.get('content-length') || 0);
      if (contentLength > MAX_UPLOAD_BYTES + 1024 * 1024) {
        return NextResponse.json(
          { error: 'Request payload is too large (max 25MB).' },
          { status: 413 }
        );
      }

      try {
        const contentType = request.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          req.body = await request.json();
        } else if (contentType.includes('application/x-www-form-urlencoded')) {
          const formData = await request.formData();
          const formObj: Record<string, any> = {};
          formData.forEach((val, key) => {
            formObj[key] = val;
          });
          req.body = formObj;
        } else if (contentType.includes('multipart/form-data')) {
          const formData = await request.formData();
          const formObj: Record<string, any> = {};
          let fileObj: any = null;

          for (const [key, val] of formData.entries()) {
            if (val instanceof File) {
              if (val.size > MAX_UPLOAD_BYTES) {
                return NextResponse.json(
                  { error: 'Uploaded file exceeds the 25MB limit.' },
                  { status: 413 }
                );
              }
              const fileBuffer = Buffer.from(await val.arrayBuffer());
              const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
              const rawExt = path.extname(val.name || '').toLowerCase();
              const ext = /^\.[a-z0-9]{1,10}$/.test(rawExt) ? rawExt : '.bin';
              const filename = uniqueSuffix + ext;

              fileObj = {
                fieldname: key,
                originalname: val.name,
                encoding: '7bit',
                mimetype: val.type,
                size: val.size,
                filename,
                buffer: fileBuffer,
                path: '',
                destination: '',
              };
            } else {
              formObj[key] = val;
            }
          }

          req.body = formObj;
          req.file = fileObj;
        }
      } catch {
        // Ignore malformed bodies gracefully
      }
    }

    // Persist uploaded file only via explicit helper OR before calling handler —
    // keep compatibility while allowing routes to reject invalid file types before writing to disk/Blob!
    const persistUpload = async (file: any) => {
      if (!file || file.path) return file;

      const pathname = request.nextUrl.pathname;
      let folder = 'profile';
      if (pathname.includes('/tasks/') && pathname.includes('/submit')) {
        folder = 'submissions';
      } else if (pathname.includes('/chat/messages')) {
        folder = 'chat';
      }

      if (process.env.BLOB_READ_WRITE_TOKEN) {
        try {
          const { put } = await import('@vercel/blob');
          const blob = await put(`involtrix/${folder}/${file.filename}`, file.buffer, {
            access: 'public',
            token: process.env.BLOB_READ_WRITE_TOKEN,
          });
          file.path = blob.url;
          file.destination = 'vercel-blob';
          return file;
        } catch (blobError) {
          console.error('Error uploading to Vercel Blob:', blobError);
        }
      }

      const uploadDir = path.join(process.cwd(), 'uploads', folder);
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const absolutePath = path.join(uploadDir, file.filename);
      fs.writeFileSync(absolutePath, file.buffer);
      file.path = absolutePath;
      file.destination = uploadDir;
      return file;
    };

    req.persistFile = () => persistUpload(req.file);

    const isHttps =
      request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim() === 'https' ||
      request.nextUrl.protocol === 'https:';

    let responseStatus = 200;
    const responseHeaders: Record<string, string> = {};
    const responseCookies: Array<{ name: string; value: string; options?: any }> = [];

    let resolveResponse!: (res: NextResponse) => void;
    const responsePromise = new Promise<NextResponse>((resolve) => {
      resolveResponse = resolve;
    });

    const res: any = {
      status(code: number) {
        responseStatus = code;
        return res;
      },
      setHeader(name: string, value: string) {
        responseHeaders[name.toLowerCase()] = value;
        return res;
      },
      type(typeStr: string) {
        responseHeaders['content-type'] = typeStr;
        return res;
      },
      cookie(name: string, value: string, options: any = {}) {
        const nextOptions: any = { ...options };
        if (options.maxAge) {
          nextOptions.maxAge = Math.floor(options.maxAge / 1000);
        }
        if (options.expires) {
          nextOptions.expires = options.expires;
        }
        nextOptions.path = options.path || '/';
        nextOptions.httpOnly = options.httpOnly !== undefined ? options.httpOnly : true;
        nextOptions.secure = options.secure !== undefined ? options.secure : isHttps;
        nextOptions.sameSite = options.sameSite || 'lax';

        responseCookies.push({ name, value, options: nextOptions });
        return res;
      },
      clearCookie(name: string, options: any = {}) {
        responseCookies.push({
          name,
          value: '',
          options: { ...options, path: options.path || '/', maxAge: 0, expires: new Date(0) },
        });
        return res;
      },
      json(data: any) {
        const nextResponse = NextResponse.json(data, {
          status: responseStatus,
          headers: responseHeaders,
        });
        responseCookies.forEach((cookie) => {
          nextResponse.cookies.set(cookie.name, cookie.value, cookie.options);
        });
        resolveResponse(nextResponse);
        return res;
      },
      send(data: any) {
        const headers = { ...responseHeaders };
        if (typeof data === 'string') {
          if (!headers['content-type']) headers['content-type'] = 'text/html';
        } else if (typeof data === 'object') {
          if (!headers['content-type']) headers['content-type'] = 'application/json';
          data = JSON.stringify(data);
        }
        const nextResponse = new NextResponse(data, {
          status: responseStatus,
          headers: headers,
        });
        responseCookies.forEach((cookie) => {
          nextResponse.cookies.set(cookie.name, cookie.value, cookie.options);
        });
        resolveResponse(nextResponse);
        return res;
      },
    };

    try {
      await handler(req, res);
    } catch (err) {
      console.error('API Adapter error:', err);
      const errResponse = NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      );
      resolveResponse(errResponse);
    }

    return responsePromise;
  };
}
