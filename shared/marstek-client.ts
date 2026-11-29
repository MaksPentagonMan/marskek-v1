import dgram from "node:dgram";
import {log} from "node:util";


export const ALLOWED_METHODS: ReadonlySet<string> = new Set([
    "Marstek.GetDevice",
    "Wifi.GetStatus",
    "BLE.GetStatus",
    "Bat.GetStatus",
    "PV.GetStatus",
    "ES.GetStatus",
    "ES.GetMode",
    "EM.GetStatus"
]);

export function assertReadOnly(method: string): void {
    if (!ALLOWED_METHODS.has(method)) {
        throw new Error(`Method "${method}" is not in the read-only whitelist`);
    }
}


export class MarstekClient {
    port: number;
    private socket = dgram.createSocket('udp4');
    private nextId = 1;
    private busy = false;
    private lastSentAt = 0;

    constructor(port: number) {
        this.port = port
    }

    open(): Promise<void> {
        return new Promise((resolve, reject) => {
            const onError = (err: Error) => { reject(err) };
            this.socket.once("error", onError);
            this.socket.bind(this.port, '0.0.0.0', () => {
                this.socket.off("error", onError);
                this.socket.setBroadcast(true)
                this.socket.on("error", (e) => console.log('socket error', e) );
                resolve()
            })
        })
    }

    close(): void {
        this.socket.close();
    }

    async call(host: string, method: string, params: object = {id: 0}): Promise<any> {
        assertReadOnly(method);
        if (this.busy) {
            throw new Error(`Another request is already in progress`);
        }
        this.busy = true;
        try {
            for (let attempt = 1; attempt <= 3; attempt++) {
                await this.waitGap()
                try {
                    return await this.sendOnce(host, method, params);
                } catch (err) {
                    console.log(`   ${method}: attempt ${attempt} failed: ${(err as Error).message}`);
                }
            }
            throw new Error(`${method}: no response after 3 attempts`);
        } finally {
            this.busy = false;
        }
    }

    private async waitGap(): Promise<void> {
        const wait = this.lastSentAt + 3000 - Date.now();
        if (wait > 0) {
            await new Promise((resolve) => setTimeout(resolve, wait));
        }
    }

    private async sendOnce(host: string, method: string, params: object): Promise<any> {
        const id = this.nextId++;
        const request = JSON.stringify({id, method, params});

        return await new Promise((resolve, reject) => {
            const onMessage = (data: Buffer, from: dgram.RemoteInfo) => {
                let reply;
                try {
                    reply = JSON.parse(data.toString());
                } catch {
                    return;
                }
                if (reply.id !== id || !('result' in reply || 'error' in reply)) {
                    return;
                }
                cleanup()
                resolve({from: from.address, ...reply})
            }
            const timer = setTimeout(() => {
                cleanup()
                reject(new Error(`timeout 5s`))
            }, 5000)

            const cleanup = () => {
                clearTimeout(timer);
                this.socket.off('message', onMessage)
            }

            this.socket.on('message', onMessage)
            console.log(`-> ${host}:${this.port} ${method} (id=${id})`)
            this.lastSentAt = Date.now();
            this.socket.send(request, this.port, host)

        })


    }


}