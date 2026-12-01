import { networkInterfaces } from 'node:os';

const port = 4200;
const interfaces = networkInterfaces();
const addresses = Object.values(interfaces)
  .flatMap((entries) => entries ?? [])
  .filter((entry) => entry.family === 'IPv4' && !entry.internal)
  .map((entry) => entry.address);

if (addresses.length === 0) {
  console.log('No se encontró una dirección IPv4 de red local.');
  console.log(`Cuando el equipo esté conectado a la red, abre http://<IP-DEL-ORDENADOR>:${port}/`);
} else {
  console.log('Abre una de estas direcciones en Safari desde el iPhone (misma red Wi-Fi):');
  for (const address of addresses) {
    console.log(`  http://${address}:${port}/`);
  }
}
