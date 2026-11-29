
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

export function assertReadOnly(method: string):void {
    if (!ALLOWED_METHODS.has(method)) {
        throw new Error(`Method "${method}" is not in the read-only whitelist`);
    }
}