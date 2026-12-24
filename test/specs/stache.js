import { expect } from 'chai';
import htm from 'htm';
import stache from '../../src/stache.js';

describe('stache', () => {
    function normalizeWhitespace(str) {
        return str.replace(/(\r\n|\r|\n)+/g, '').replace(/\t/g, '').replace(/\s{2,}/g, ' ');
    }

    function normalize(data) {
        if (typeof data === 'string') {
            if ((/^[\s\n\t\r]+$/).test(data)) {
                return '';
            }
            return normalizeWhitespace(data);
        }
        if (Array.isArray(data)) {
            return data.map((val) => normalize(val));
        }
        return data;
    }

    function expectResult(data, expected) {
        expect(normalize(data)).to.deep.equal(expected);
    }

    it('should interpolate a value', () => {
        const tpl = stache('Hello {{ value }}!');

        const result = tpl({
            value: 'World'
        });

        expectResult(result, [
            ['Hello ', '!'],
            ['World']
        ]);
    });

    it('should support multiline templates', () => {
        const tpl = stache(`
            {{foo}}
        `);

        const result = tpl({
            foo: 'bar'
        });

        expectResult(result, [
            ['', ''],
            ['bar']
        ]);
    });

    it('should support expressions', () => {
        const tpl = stache('{{ foo ? bar.toUpperCase() : add(baz + qux) }}');

        const result1 = tpl({
            foo: true,
            bar: 'abc',
            baz: 5,
            qux: 2,
            add: (val) => val + 10
        });
        expectResult(result1, [
            ['', ''],
            ['ABC']
        ]);

        const result2 = tpl({
            foo: false,
            bar: 'abc',
            baz: 5,
            qux: 2,
            add: (val) => val + 10
        });
        expectResult(result2, [
            ['', ''],
            [17]
        ]);
    });

    it('should support an if directive', () => {
        const tpl = stache(`
            {{if foo}}
                {{bar}}
            {{/if}}
        `);

        const result1 = tpl({
            foo: true,
            bar: 'baz'
        });
        expectResult(result1, [
            ['', ''],
            ['baz']
        ]);

        const result2 = tpl({
            foo: false,
            bar: 'baz'
        });
        expectResult(result2, [
            [''],
            []
        ]);
    });

    it('should support an if-else directive', () => {
        const tpl = stache(`
            {{if foo}}
                {{bar}}
            {{else}}
                {{baz}}
            {{/if}}
        `);

        const result1 = tpl({
            foo: true,
            bar: 'abc',
            baz: 123
        });
        expectResult(result1, [
            ['', ''],
            ['abc']
        ]);

        const result2 = tpl({
            foo: false,
            bar: 'abc',
            baz: 123
        });
        expectResult(result2, [
            ['', ''],
            [123]
        ]);
    });

    it('should support an if-else-if directive', () => {
        const tpl = stache(`
            {{if foo}}
                {{bar}}
            {{else if baz < 10}}
                {{baz + 10}}
            {{else}}
                {{qux}}
            {{/if}}
        `);

        const result1 = tpl({
            foo: true,
            bar: 'abc',
            baz: 5,
            qux: true
        });
        expectResult(result1, [
            ['', ''],
            ['abc']
        ]);

        const result2 = tpl({
            foo: false,
            bar: 'abc',
            baz: 5,
            qux: true
        });
        expectResult(result2, [
            ['', ''],
            [15]
        ]);

        const result3 = tpl({
            foo: false,
            bar: 'abc',
            baz: 15,
            qux: true
        });
        expectResult(result3, [
            ['', ''],
            [true]
        ]);
    });

    it('should support nested if directives', () => {
        const tpl = stache(`
            {{if foo}}
                {{if bar === 10}}
                    {{bar}}
                {{else}}
                    {{baz}}
                {{/if}}
            {{else}}
                empty
            {{/if}}
        `);

        const result1 = tpl({
            foo: false,
            bar: 10,
            baz: 20
        });
        expectResult(result1, [
            [' empty '],
            []
        ]);

        const result2 = tpl({
            foo: true,
            bar: 10,
            baz: 20
        });
        expectResult(result2, [
            ['', ''],
            [10]
        ]);

        const result3 = tpl({
            foo: true,
            bar: 11,
            baz: 20
        });
        expectResult(result3, [
            ['', ''],
            [20]
        ]);
    });

    it('should support a complex if directive', () => {
        const tpl = stache(`
            {{if !foo || (bar >= 10 && baz.startsWith('foo'))}}
                {{100}}
            {{else}}
                {{200}}
            {{/if}}
        `);

        const result1 = tpl({
            foo: true,
            bar: 10,
            baz: 'foo'
        });
        expectResult(result1, [
            ['', ''],
            [100]
        ]);

        const result2 = tpl({
            foo: true,
            bar: 11,
            baz: 'fooo'
        });
        expectResult(result2, [
            ['', ''],
            [100]
        ]);

        const result3 = tpl({
            foo: true,
            bar: 20,
            baz: 'foo bar'
        });
        expectResult(result3, [
            ['', ''],
            [100]
        ]);

        const result4 = tpl({
            foo: false,
            bar: 10,
            baz: 'foo'
        });
        expectResult(result4, [
            ['', ''],
            [100]
        ]);

        const result5 = tpl({
            foo: true,
            bar: 5,
            baz: 'foo'
        });
        expectResult(result5, [
            ['', ''],
            [200]
        ]);

        const result6 = tpl({
            foo: true,
            bar: 10,
            baz: 'fo'
        });
        expectResult(result6, [
            ['', ''],
            [200]
        ]);
    });

    it('should support an each directive', () => {
        const tpl = stache(`
            {{each items as item}}
                {{item}}
            {{/each}}
        `);

        const result1 = tpl({
            items: [1, 2, 3]
        });
        expectResult(result1, [
            ['', '', '', ''],
            [1, 2, 3]
        ]);

        const result2 = tpl({
            items: ['a', 'b', 'c', 'd', 'e']
        });
        expectResult(result2, [
            ['', '', '', '', '', ''],
            ['a', 'b', 'c', 'd', 'e']
        ]);
    });

    it('should support an each directive with the index', () => {
        const tpl = stache(`
            {{each items as item, i}}
                {{i}}: {{item}}
            {{/each}}
        `);

        const result1 = tpl({
            items: [10, 20, 30]
        });
        expectResult(result1, [
            ['', ': ', '', ': ', '', ': ', ''],
            [0, 10, 1, 20, 2, 30]
        ]);

        const result2 = tpl({
            items: ['a', 'b', 'c', 'd', 'e']
        });
        expectResult(result2, [
            ['', ': ', '', ': ', '', ': ', '', ': ', '', ': ', ''],
            [0, 'a', 1, 'b', 2, 'c', 3, 'd', 4, 'e']
        ]);
    });

    it('should support nested each directives', () => {
        const tpl = stache(`
            {{each items as numbers}}
                {{each numbers as num}}
                    {{num}}
                {{/each}}
            {{/each}}
        `);

        const result1 = tpl({
            items: [
                [1, 2, 3],
                [10, 20]
            ]
        });
        expectResult(result1, [
            ['', '', '', '', '', ''],
            [1, 2, 3, 10, 20]
        ]);

        const result2 = tpl({
            items: [
                ['a', 'b', 'c', 'd', 'e'],
                ['f', 'g']
            ]
        });
        expectResult(result2, [
            ['', '', '', '', '', '', '', ''],
            ['a', 'b', 'c', 'd', 'e', 'f', 'g']
        ]);
    });

    it('should support an each directive with an object', () => {
        const tpl = stache(`
            {{each props as key, value}}
                {{key}}: {{value}}
            {{/each}}
        `);

        const result1 = tpl({
            props: {
                foo: 1,
                bar: 2,
                baz: 3
            }
        });

        expectResult(result1, [
            ['', ': ', '', ': ', '', ': ', ''],
            ['foo', 1, 'bar', 2, 'baz', 3]
        ]);

        const result2 = tpl({
            props: {
                a: 10,
                b: 20,
                c: 30,
                d: 40,
                e: 50
            }
        });
        expectResult(result2, [
            ['', ': ', '', ': ', '', ': ', '', ': ', '', ': ', ''],
            ['a', 10, 'b', 20, 'c', 30, 'd', 40, 'e', 50]
        ]);
    });

    it('should support nested object each directives', () => {
        const tpl = stache(`
            {{each props as name, obj}}
                {{each obj as key, value}}
                    {{key}}, {{value}}
                {{/each}}
            {{/each}}
        `);

        const result1 = tpl({
            props: {
                foo: {
                    a: 1,
                    b: 2,
                    c: 3
                },
                bar: {
                    y: 10,
                    z: 20
                }
            }
        });

        expectResult(result1, [
            ['', ', ', '', ', ', '', ', ', '', ', ', '', ', ', ''],
            ['a', 1, 'b', 2, 'c', 3, 'y', 10, 'z', 20]
        ]);

        const result2 = tpl({
            props: {
                aaa: {
                    aa: true,
                    bb: false
                },
                bbb: {
                    cc: 'foo',
                    dd: 'bar',
                    ee: 'baz'
                },
                ccc: {
                    ff: 123
                }
            }
        });

        expectResult(result2, [
            ['', ', ', '', ', ', '', ', ', '', ', ', '', ', ', '', ', ', ''],
            ['aa', true, 'bb', false, 'cc', 'foo', 'dd', 'bar', 'ee', 'baz', 'ff', 123]
        ]);
    });

    it('should support each directive with iterable', () => {
        function makeIterator(chars) {
            let i = 0;
            return {
                [Symbol.iterator]() {
                    return {
                        next: () => i < chars.length ? {value: chars[i++], done: false} : {done: true}
                    };
                }
            };
        }

        const tpl = stache(`
            {{each items as item}}
                {{item}}
            {{/each}}
        `);

        const result1 = tpl({
            items: makeIterator([1, 2, 3])
        });
        expectResult(result1, [
            ['', '', '', ''],
            [1, 2, 3]
        ]);

        const result2 = tpl({
            items: makeIterator(['a', 'b', 'c', 'd', 'e'])
        });
        expectResult(result2, [
            ['', '', '', '', '', ''],
            ['a', 'b', 'c', 'd', 'e']
        ]);
    });

    it('should support a combination of each and if directives', () => {
        const tpl = stache(`
            {{each items as item}}
                {{if item}}
                    {{'foo'}}
                {{else}}
                    {{'bar'}}
                {{/if}}
            {{/each}}
        `);

        const result1 = tpl({
            items: [
                true,
                false,
                0,
                ''
            ]
        });
        expectResult(result1, [
            ['', '', '', '', ''],
            ['foo', 'bar', 'bar', 'bar']
        ]);

        const result2 = tpl({
            items: [
                NaN,
                ' ',
                null,
                undefined,
                1
            ]
        });
        expectResult(result2, [
            ['', '', '', '', '', ''],
            ['bar', 'foo', 'bar', 'bar', 'foo']
        ]);
    });

    it('should support leading and trailing spaces within delimiters', () => {
        const tpl = stache(`
            {{ each items as item }}
                {{ if item > 10  }}
                    {{item + 5 }}
                {{  else}}
                    {{  item - 5    }}
                {{/if}}
            {{  /each   }}
        `);

        const result = tpl({
            items: [5, 20, 10, 15, 6, 8]
        });

        expectResult(result, [
            ['', '', '', '', '', '', ''],
            [0, 25, 5, 20, 1, 3]
        ]);
    });

    it('should support tagged template compatible parsers', () => {
        const html = htm.bind((tag, props, ...children) => {
            return {tag, props: props || {}, children};
        });

        function createTemplate(source) {
            const tpl = stache(source);
            return (data) => {
                const [strings, values] = tpl(data);
                return html(strings, ...values);
            };
        }

        const tpl = createTemplate(`
            <div>
                {{if foo === 1}}
                    <em>{{ bar + 100 }}</em>
                {{else if foo === 2}}
                    <span>{{ baz.toUpperCase() }}</span>
                {{/if}}
            </div>
            <ul onclick={{handleClick}}>
                {{each items as item, i}}
                    <li class="foo">{{i}}: {{item}}</li>
                {{/each}}
            </ul>
        `);

        const handleClick = () => {};

        const vnode1 = tpl({
            foo: 1,
            bar: 255,
            baz: 'abc',
            handleClick,
            items:  ['W', 'X', 'Y', 'Z']
        });

        expect(vnode1).to.deep.equal([
            {
                tag: 'div',
                props: {},
                children: [
                    {
                        tag: 'em',
                        props: {},
                        children: [355]
                    }
                ]
            },
            {
                tag: 'ul',
                props: {
                    onclick: handleClick
                },
                children: [
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [0, ': ', 'W']
                    },
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [1, ': ', 'X']
                    },
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [2, ': ', 'Y']
                    },
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [3, ': ', 'Z']
                    }
                ]
            },
        ]);

        const vnode2 = tpl({
            foo: 2,
            bar: 123,
            baz: 'abc',
            handleClick,
            items:  [10, 20, 30]
        });

        expect(vnode2).to.deep.equal([
            {
                tag: 'div',
                props: {},
                children: [
                    {
                        tag: 'span',
                        props: {},
                        children: ['ABC']
                    }
                ]
            },
            {
                tag: 'ul',
                props: {
                    onclick: handleClick
                },
                children: [
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [0, ': ', 10]
                    },
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [1, ': ', 20]
                    },
                    {
                        tag: 'li',
                        props: {class: 'foo'},
                        children: [2, ': ', 30]
                    }
                ]
            },
        ]);
    });
});
