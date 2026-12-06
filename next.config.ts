import type { NextConfig } from "next";
import fs from "node:fs";

// Node/libuv on Windows FAT32 drives returns EISDIR instead of EINVAL when
// readlink() is called on regular files or non-symlink directories.
if (process.platform === "win32") {
  const g = globalThis as unknown as { __jaifaWinReadlinkPatched?: boolean };
  if (!g.__jaifaWinReadlinkPatched) {
    g.__jaifaWinReadlinkPatched = true;
    const origReadlink = fs.readlink.bind(fs);
    const normalizeErr = (err: NodeJS.ErrnoException | null) => {
      if (err && err.code === "EISDIR") {
        err.code = "EINVAL";
        err.errno = -4071;
      }
      return err;
    };

    (fs as unknown as { readlink: typeof fs.readlink }).readlink = function (
      p: fs.PathLike,
      optionsOrCb: unknown,
      maybeCb?: unknown
    ) {
      if (typeof optionsOrCb === "function") {
        const cb = optionsOrCb as (err: NodeJS.ErrnoException | null, res: string | Buffer) => void;
        return origReadlink(p, (err, res) => cb(normalizeErr(err), res));
      }
      const cb = maybeCb as (err: NodeJS.ErrnoException | null, res: string | Buffer) => void;
      return origReadlink(p, optionsOrCb as fs.EncodingOption, (err, res) =>
        cb(normalizeErr(err), res)
      );
    } as typeof fs.readlink;

    const origPromisesReadlink = fs.promises.readlink.bind(fs.promises);
    fs.promises.readlink = async function (
      p: fs.PathLike,
      options?: fs.ObjectEncodingOptions | BufferEncoding | null
    ) {
      try {
        return await (origPromisesReadlink as (path: fs.PathLike, opts?: unknown) => Promise<string>)(
          p,
          options
        );
      } catch (err) {
        throw normalizeErr(err as NodeJS.ErrnoException);
      }
    } as typeof fs.promises.readlink;
  }
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
    localPatterns: [
      {
        pathname: "/images/**",
      },
      {
        pathname: "/api/images/**",
      },
    ],
  },
  webpack: (config) => {
    config.resolve.symlinks = false;
    if (config.resolveLoader) {
      config.resolveLoader.symlinks = false;
    }
    return config;
  },
};

export default nextConfig;
