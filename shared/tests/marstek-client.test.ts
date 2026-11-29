import {test} from 'node:test'
import assert from 'node:assert/strict'
import { ALLOWED_METHODS, assertReadOnly } from '../marstek-client.ts'


test('заборонені помилку', () => {
    const forbidden = [
        'ES.SetMode',
        'DOD.SET',
        'Led.Ctrl',
        'Ble.Adv',
        'Set.Ver',
        'Reset.Factory',
        'es.getstatus',
        'Bat.GetStatusX',
        '',
    ];
    for (const m of forbidden){
        assert.throws(() => assertReadOnly(m), /whitelist/, m)
    }
})

test('Дозволені методи',() => {
for (const m of ALLOWED_METHODS) {
    assert.doesNotThrow(() => assertReadOnly(m))
}
})