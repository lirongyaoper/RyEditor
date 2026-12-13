/* 以文字串为键的查找表(引用式链接的地址表、标题计数、元数据……)的读写。

 * 上游直接写 obj[key],而 key 来自用户输入。写成 constructor、toString、__proto__ 的时候,
 * 读到的是 Object.prototype 上的东西(一个函数),后面拿它当字符串用就抛 TypeError:
 *   [__proto__]: http://x 加 [a][__proto__]  →  TypeError(上游 2.1.0 同样如此)
 * 所以一律只认"自有属性";写入 __proto__ 这种名字要走 defineProperty(普通赋值会被原型上的 setter 吃掉)。 */
const hasOwnProperty = Object.prototype.hasOwnProperty;

export function hasOwn(obj, key) {
  return hasOwnProperty.call(obj, key);
}

export function setOwn(obj, key, value) {
  Object.defineProperty(obj, key, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
