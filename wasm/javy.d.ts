/** Javy's I/O globals in the WASI module: synchronous reads and writes on a file descriptor. */
declare const Javy: {
    IO: {
        readSync(fd: number, buffer: Uint8Array): number;
        writeSync(fd: number, buffer: Uint8Array): number;
    };
};
