const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('=== BUILD RAYMAN LEGENDS NWA (NUMWORKS N0110/N0115/N0120) ===\n');

const gameDir = 'games/rayman';
const outDir = 'web/apps/rayman';
fs.mkdirSync(outDir, { recursive: true });

const localNwlink = path.join(process.env.APPDATA || '', 'npm', 'nwlink.cmd');
const nwlinkCmd = fs.existsSync(localNwlink) ? `"${localNwlink}"` : 'npx --yes -- nwlink@1.0.0';

// 1. Build Epsilon OS app icon object from 55x56 PNG
console.log('1. Converting games/rayman/rayman_icon.png -> rayman_icon.o...');
execSync(`${nwlinkCmd} png-icon-o "${path.join(gameDir, 'rayman_icon.png')}" "${path.join(gameDir, 'rayman_icon.o')}"`, { stdio: 'inherit' });

// 2. Compile C sources for ARM Cortex-M7 EADK
const cflags = '-mthumb -mfloat-abi=hard -mcpu=cortex-m7 -mfpu=fpv5-sp-d16 -DPLATFORM_DEVICE=1 -Os -Wall -Wextra -Werror -ffreestanding -fno-builtin -Ilauncher/include -Igames/rayman -fno-exceptions -fno-unwind-tables -fdata-sections -ffunction-sections';
const srcs = ['rayman_game.c', 'rayman_assets.c', 'rayman_main.c'];
const objs = [];
for (const s of srcs) {
  const cp = path.join(gameDir, s);
  const op = path.join(gameDir, s.replace('.c', '.o'));
  console.log(`2. Compiling ${cp}...`);
  execSync(`arm-none-eabi-gcc ${cflags} -c "${cp}" -o "${op}"`, { stdio: 'inherit' });
  objs.push(op);
}
objs.push(path.join(gameDir, 'rayman_icon.o'));

const libgcc = execSync('arm-none-eabi-gcc -mthumb -mfloat-abi=hard -mcpu=cortex-m7 -mfpu=fpv5-sp-d16 -print-libgcc-file-name', { encoding: 'utf8' }).trim();
const nwaOut = path.join(outDir, 'RaymanLegends.nwa');

const ldFlags = [
  '-mthumb', '-mfloat-abi=hard', '-mcpu=cortex-m7', '-mfpu=fpv5-sp-d16',
  '-Wl,--relocatable', '-nostartfiles', '-nodefaultlibs',
  '-Wl,-e,main',
  '-Wl,-u,eadk_app_name',
  '-Wl,-u,eadk_app_icon',
  '-Wl,-u,eadk_api_level',
  '-Wl,--gc-sections'
];
console.log(`\n3. Linking ${nwaOut}...`);
execSync(`arm-none-eabi-gcc ${ldFlags.join(' ')} ${objs.map(o => `"${o}"`).join(' ')} "${libgcc}" -o "${nwaOut}"`, { stdio: 'inherit' });
execSync(`arm-none-eabi-size "${nwaOut}"`, { stdio: 'inherit' });

// 4. Verify standalone flat BIN conversion across all 4 memory maps
const tmpDir = path.join(gameDir, 'tmp_verify');
fs.mkdirSync(tmpDir, { recursive: true });
const maps = [
  { name: 'N0120', flash: '0x90180000', ram: '0x240118a4' },
  { name: 'N0120_58', flash: '0x90580000', ram: '0x240118a4' },
  { name: 'N0110', flash: '0x90200000', ram: '0x20000000' },
  { name: 'N0115', flash: '0x90600000', ram: '0x200118a4' }
];
let maxBinSize = 0;
for (const m of maps) {
  const outBin = path.join(tmpDir, `rayman_${m.name}.bin`);
  execSync(`${nwlinkCmd} nwa-bin "${nwaOut}" "${outBin}" --flash-start ${m.flash} --ram-start ${m.ram}`, { stdio: 'inherit' });
  const sz = fs.statSync(outBin).size;
  maxBinSize = Math.max(maxBinSize, sz);
  console.log(`   ✓ ${m.name}: ${sz} bytes (${(sz / 1024).toFixed(1)} KB)`);
}
fs.rmSync(tmpDir, { recursive: true, force: true });

const nwaSize = fs.statSync(nwaOut).size;
console.log(`\n=== DONE: ${nwaOut} (${(nwaSize / 1024).toFixed(1)} KB) | BIN max: ${(maxBinSize / 1024).toFixed(1)} KB ===`);
