import { Koi, KoiPlugin } from "koi-core";
import { KoiRandom, KoiRange } from "koi-random";

@Koi.Reg("Literal")
export class KoiLiteral extends KoiPlugin {
    readonly name = "Koi.Plugin.Literal";
    readonly version = "0.0.1";
    readonly description = "字符串插件";
    readonly author = "Koi Team | DoooReyn";

    override onAttach() {}

    override onDetach() {}

    /** 字符集 */
    private charSet: Record<string, [number, number]> = {
        /** 基本汉字 */
        BasicChinese: [0x4e00, 0x9fa5],
        /** 数字0-9	*/
        Numbers: [0x30, 0x39],
        /** 小写英文字母 */
        LowerCaseAlphabet: [0x61, 0x7a],
        /** 大写英文字母 */
        UpperCaseAlphabet: [0x41, 0x5a],
    } as const;

    /**
     * 格式化字符串
     * 支持两种格式：
     * 1. 位置参数: format("Hello, {0}!", "World") => "Hello, World!"
     * 2. 命名参数: format("Hello, {name}!", { name: "World" }) => "Hello, World!"
     *
     * @param template 模板字符串，使用 {0}, {1}, ... 或 {name} 作为占位符
     * @param args 要替换的参数，可以是多个参数或一个对象
     * @returns 格式化后的字符串
     */
    public fmt(template: string, ...args: any[]): string {
        if (args.length === 0) {
            return template;
        }

        // 如果只有一个参数且为对象，则使用命名参数格式化
        if (args.length === 1 && typeof args[0] === "object" && args[0] !== null && !Array.isArray(args[0])) {
            const params = args[0];
            return template.replace(/{([^{}]*)}/g, (match, key) => {
                const value = params[key];
                return value !== undefined ? String(value) : match;
            });
        }

        // 否则使用位置参数格式化
        return template.replace(/{(\d+)}/g, (match, index) => {
            const value = args[parseInt(index, 10)];
            return value !== undefined ? String(value) : match;
        });
    }

    /**
     * 将字符串的首字母转为大写
     * @param str 输入字符串
     * @returns 首字母大写的字符串
     */
    public capitalize(str: string): string {
        if (!str || str.length === 0) {
            return str;
        }
        return str.charAt(0).toUpperCase() + str.slice(1);
    }

    /**
     * 将字符串的首字母转为小写
     * @param str 输入字符串
     * @returns 首字母小写的字符串
     */
    public unCapitalize(str: string): string {
        if (!str || str.length === 0) {
            return str;
        }
        return str.charAt(0).toLowerCase() + str.slice(1);
    }

    /**
     * 字符串转大写
     * @param str 输入字符串
     * @returns
     */
    public upper(str: string) {
        return str.toUpperCase();
    }

    /**
     * 字符串转小写
     * @param str 输入字符串
     * @returns
     */
    public lower(str: string) {
        return str.toLowerCase();
    }

    /**
     * 检查字符串是否为空或只包含空白字符
     * @param str 输入字符串
     * @returns 如果字符串为null、undefined、空字符串或只包含空白字符，则返回true
     */
    public blank(str: string | null | undefined): boolean {
        return str === null || str === undefined || str.trim() === "";
    }

    /**
     * 检查字符串是否不为空且不只包含空白字符
     * @param str 输入字符串
     * @returns 如果字符串不为null、undefined、空字符串且不只包含空白字符，则返回true
     */
    public notBlank(str: string | null | undefined): boolean {
        return !this.blank(str);
    }

    /**
     * 截断字符串到指定长度，并添加省略号
     * @param str 输入字符串
     * @param maxLength 最大长度
     * @param ellipsis 省略号字符串，默认为"..."
     * @returns 截断后的字符串
     */
    public truncate(str: string, maxLength: number, ellipsis: string = "..."): string {
        if (!str || str.length <= maxLength) {
            return str;
        }
        return str.substring(0, maxLength - ellipsis.length) + ellipsis;
    }

    /**
     * 比对版本号
     * @desc 相等: 0
     * @desc 大于: 1
     * @desc 小于: -1
     * @param version1 版本号 1
     * @param version2 版本号 2
     */
    public compareVersion(version1: string, version2: string) {
        const f = (str: string) => str.split(".").map((v) => parseInt(v));
        const v1 = f(version1);
        const v2 = f(version2);
        const maxLen = Math.max(v1.length, v2.length);
        for (let i = 0; i < maxLen; i++) {
            const w1 = v1[i] ?? 0;
            const w2 = v2[i] ?? 0;
            if (w1 > w2) return 1;
            if (w1 < w2) return -1;
        }
        return 0;
    }

    /**
     * 字符串按行拼接
     * @param strings 字符串列表
     */
    public joinLines(...strings: string[]) {
        return strings.join("\n");
    }

    /**
     * 数字高位补零
     * @param num 数字（正整数）
     * @param digits 位数
     * @returns
     */
    public zeroPadStart(num: number, digits: number) {
        return (Array(digits).fill(0).join("") + String(num)).slice(-digits);
    }

    /**
     * 创建序列帧名称序列
     * @param name 前缀
     * @param num 数量
     * @param seq 分隔符
     * @returns
     */
    public generateAnimation(name: string, num: number, seq = "_") {
        return Array(num)
            .fill(0)
            .map((_, i) => name + seq + this.zeroPadStart(i, 2));
    }

    /**
     * 从网址中分离出参数
     * @param url 网址
     */
    public extractUrlParams(url?: string) {
        url ??= window.location ? window.location.href : "";
        let params: Record<string, string> = {};
        if (this.blank(url)) return params;

        let name: string, value: string;
        let num = url.indexOf("?");
        url = url.substring(num + 1);

        let arr = url.split("&");
        for (let i = 0, l = arr.length; i < l; i++) {
            num = arr[i].indexOf("=");
            if (num > 0) {
                name = arr[i].substring(0, num);
                value = arr[i].substring(num + 1);
                params[name] = value;
            }
        }
        return params;
    }

    /**
     * 获取唯一 ID
     * @param tag 标识
     */
    public uniqueId(tag?: string) {
        const random = Koi.Shared.use(KoiRandom);
        const part1 = tag ?? "generic";
        const part2 = Date.now() % 10 ** 5;
        const part3 = random.randomInteger(1001, 9999, KoiRange.L1R1);
        return `${part1}-${part2}-${part3}`;
    }

    /**
     * 字符串占用字节数缓存
     */
    private byteLengthOfStr: Record<string, number> = Object.create(null);

    /**
     * 计算字符串占用字节数
     * @param str 字符串
     * @param cache 是否缓存结果，默认为 false
     */
    public getByteLength(str: string, cache: boolean = false): number {
        if (this.byteLengthOfStr[str] !== undefined) {
            return this.byteLengthOfStr[str];
        } else {
            const length = new Blob([str]).size;
            if (cache) this.byteLengthOfStr[str] = length;
            return length;
        }
    }

    /**
     * 随机一个字符
     * @param charset 字符集
     */
    public randomCharInCharset(charset: keyof typeof this.charSet) {
        const random = Koi.Shared.use(KoiRandom);
        return String.fromCharCode(random.randomInteger(...this.charSet[charset], KoiRange.L1R1));
    }

    /**
     * 随机 N 个字符
     * @param charset 字符集
     * @param n 个数
     */
    public randomCharsInCharset(charset: keyof typeof this.charSet, n: number) {
        let words = "";
        n = Math.max(Math.floor(n), 1);
        for (let i = 0; i < n; i++) {
            words += this.randomCharInCharset(charset);
        }
        return words;
    }

    /**
     * 随机 N 个字符
     * @param charsetList 字符集列表
     * @param n 个数
     */
    public randomCharsInCharsetList(charsetList: (keyof typeof this.charSet)[], n: number) {
        const random = Koi.Shared.use(KoiRandom);
        const count = charsetList.length;
        let words = "";
        n = Math.max(Math.floor(n), 1);
        for (let i = 0; i < n; i++) {
            const charset = charsetList[random.randomInteger(0, count, KoiRange.L1R0)];
            words += this.randomCharInCharset(charset);
        }
        return words;
    }

    /**
     * 随机 N 个中文
     * @param n 个数
     */
    public randomChinese(n: number) {
        return this.randomCharsInCharset("BasicChinese", n);
    }

    /**
     * 随机 N 个英文字母
     * @param n 个数
     * @returns
     */
    public randomAlphabets(n: number) {
        return this.randomCharsInCharsetList(["UpperCaseAlphabet", "LowerCaseAlphabet"], n);
    }

    /**
     * 随机 N 个数字
     * @param n 个数
     * @returns
     */
    public randomNumbers(n: number) {
        return this.randomCharsInCharset("Numbers", n);
    }

    /**
     * 从给定字符串中随机生成 N 个字符
     * @param chars 给定字符串
     * @param n 个数
     * @returns
     */
    public randomCharsInChars(chars: string, n: number) {
        const random = Koi.Shared.use(KoiRandom);
        const count = chars.length;
        let words = "";
        n = Math.max(Math.floor(n), 1);
        for (let i = 0; i < n; i++) {
            words += chars[random.randomInteger(0, count, KoiRange.L1R0)];
        }
        return words;
    }

    /**
     * 检测输入字符是否中文
     * @param char 输入字符
     * @returns
     */
    public isChinese(char: string) {
        const code = char.charCodeAt(0);
        return (
            (code >= 0x4e00 && code <= 0x9fff) || // CJK统一汉字
            (code >= 0x3400 && code <= 0x4dbf) || // CJK扩展A
            (code >= 0xf900 && code <= 0xfaff) // CJK兼容汉字
        );
    }

    /**
     * 检查字符是否为英文字母
     * @param char 字符
     * @returns 是否为英文字母
     */
    public isEnglishLetter(char: string): boolean {
        return /^[a-zA-Z]$/.test(char);
    }

    /**
     * 将字符串拆分为单字数组，其中连续的英文字母为一个单字
     * @param text 输入字符串
     * @returns 拆分后的单字数组
     * @example
     * splitText("Hello, world") // ["Hello", ",", " ", "world"]
     * splitText("你好world") // ["你", "好", "world"]
     * splitText("abc123def") // ["abc", "1", "2", "3", "def"]
     */
    public split(text: string): string[] {
        if (!text || text.length === 0) {
            return [];
        }

        const result: string[] = [];
        let currentWord = "";

        for (let i = 0; i < text.length; i++) {
            const char = text[i];

            // 检查是否为英文字母
            if (this.isEnglishLetter(char)) {
                // 如果当前字符是英文字母，添加到当前单词中
                currentWord += char;
            } else {
                // 如果当前字符不是英文字母
                // 1. 先保存之前的英文单词（如果有的话）
                if (currentWord.length > 0) {
                    result.push(currentWord);
                    currentWord = "";
                }

                // 2. 添加当前非英文字符
                result.push(char);
            }
        }

        // 处理最后一个单词（如果字符串以英文字母结尾）
        if (currentWord.length > 0) {
            result.push(currentWord);
        }

        return result;
    }
}
