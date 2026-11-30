import {existsSync, mkdirSync, writeFileSync} from "node:fs";
import {MarstekClient} from "../shared/marstek-client.ts";

if (existsSync('.env')) {
    process.loadEnvFile('.env')
}
const port = Number(process.env.MARSTEK_PORT || 30000)
const broadcast = process.env.MARSTEK_BROADCAST || '255.255.255.255'
let ip = process.env.MARSTEK_IP ?? ''
const outDir = 'probe/out'



function save(method: string, data: unknown): void {
    writeFileSync(`${outDir}/${method}.json`, JSON.stringify(data, null, 2))
}

mkdirSync(outDir, {recursive: true});
const client = new MarstekClient(port)
await client.open()


try {
    const reply = await client.call(ip || broadcast, 'Marstek.GetDevice', {ble_mac: '0'})
    save('Marstek.GetDevice', reply)
    ip = reply.from
    console.log(`Станцію знайдено: ${ip}`)
} catch (err) {
    console.log(`Marstek.GetDevice: ${(err as Error).message}`)
    if (!ip) {
        console.log('Станцію не знайдено. Впишіть MARSTEK_IP у .env і перевірте, що Local API увімкнено.');
        client.close();
        process.exit(1);
    }
}



const methods = [
    'Wifi.GetStatus',
    'BLE.GetStatus',
    'Bat.GetStatus',
    // 'PV.GetStatus',
    'ES.GetStatus',
    'ES.GetMode',
    'EM.GetStatus',
];

for (const method of methods) {
    try {
        const reply = await client.call(ip, method);
        save(method, reply)
        console.log(`<- ${method}: ${JSON.stringify(reply.result ?? reply.error)}`);
    } catch (err) {
        save(method, {error: (err as Error).message})
    }
}

client.close()
console.log(`Готово, файл в ./${outDir}/`)