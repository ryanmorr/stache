# stache

[![Version Badge][version-image]][project-url]
[![License][license-image]][license-url]

> Micro mustache-style template parser

## Install

Download the [CJS](https://github.com/ryanmorr/stache/raw/master/dist/cjs/stache.js), [ESM](https://github.com/ryanmorr/stache/raw/master/dist/esm/stache.js), [UMD](https://github.com/ryanmorr/stache/raw/master/dist/umd/stache.js) versions or install via NPM:

``` sh
npm install @ryanmorr/stache
```

## Usage

Similar to how tagged templates parse template literals, stache parses a mustache string template into an array of static strings and an array of the interpolated values:

``` javascript
import stache from '@ryanmorr/stache';

const tpl = stache('{{firstName}} {{lastName}}');

const [strings, values] = tpl({
    firstName: 'John',
    lastName: 'Doe'
});

console.log(strings); //=> ["", " ", ""]
console.log(values); //=> ["John", "Doe"]
```

In addition to simple value interpolation, you can also execute expressions between the delimiters:

``` javascript
const tpl = stache(`{{a + b * c}}`);

const [strings, values] = tpl({
    a: 1,
    b: 2,
    c: 3
});

console.log(strings); //=> ["", ""]
console.log(values); //=> [7]
```

Manipulate control flow with if/else statements:

``` javascript
const tpl = stache(`
    {{if hour < 12}}
        Good Morning
    {{else if hour < 18}}
        Good afternoon
    {{else}}
        Good evening
    {{/if}}
`);

const [strings, values] = tpl({
    hour: 15
});

console.log(strings); //=> ["Good afternoon"]
console.log(values); //=>  []
```

Loop through arrays and iterables:

``` javascript
const tpl = stache(`
    {{each items as item, index}}
        {{index + 1}}: {{item}}
    {{/each}}
`);

const [strings, values] = tpl({
    items: ['foo', 'bar', 'baz']
});

console.log(strings); //=> ["", ": ", "", ": ", "", ": ", ""]
console.log(values); //=>  [1, "foo", 2, "bar", 3, "baz"]
```

Enumerate object key/value pairs:

``` javascript
const tpl = stache(`
    {{each props as key, value}}
        {{key}}: {{value}}
    {{/each}}
`);

const [strings, values] = tpl({
    props: {
        foo: 1,
        bar: 2,
        baz: 3
    }
});

console.log(strings); //=> ["", ": ", "", ": ", "", ": ", ""]
console.log(values); //=>  ["foo", 1, "bar", 2, "baz", 3]
```

## Examples

You can use the arrays of strings and values to formulate your own custom templating solution. For example, here's a basic string templating engine:

``` javascript
import stache from '@ryanmorr/stache';

function createTemplate(source) {
    const tpl = stache(source);
    return (data) => {
        const [strings, values] = tpl(data);
        return strings.reduce((acc, str, i) => acc + (values[i - 1]) + str);
    };
}

const tpl = createTemplate(`
    <ul>
        {{each items as item}}
            <li>{{item}}</li>
        {{/each}}
    </ul>
`);

const html = tpl({
    items: ['foo', 'bar', 'baz']
});

console.log(html); //=> "<ul><li>foo</li><li>bar/li><li>baz</li></ul>
```

You can also combine stache with a tagged template compatible parser for expanded functionality. The following uses [htm](https://github.com/developit/htm) for a hyperscript-based solution:

``` javascript
import htm from 'htm';
import stache from '@ryanmorr/stache';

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

const tpl = createTemplate('<div id={{id}} onclick={{handler}}>{{content}}</div>');

const vnode = tpl({
    id: 'foo',
    content: 'bar',
    handler: () => console.log('clicked')
});

console.log(vnode); //=> {tag: 'div', props: {id: 'foo', onclick: handler}, children: ['bar']}
```

## License

This project is dedicated to the public domain as described by the [Unlicense](http://unlicense.org/).

[project-url]: https://github.com/ryanmorr/stache
[version-image]: https://img.shields.io/github/package-json/v/ryanmorr/stache?color=blue&style=flat-square
[license-image]: https://img.shields.io/github/license/ryanmorr/stache?color=blue&style=flat-square
[license-url]: UNLICENSE
