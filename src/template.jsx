import React, { Fragment, memo } from 'react';
import parse, { attributesToProps, domToReact } from 'html-react-parser';

const options = {
  replace(node) {
    if (node.name === 'select') {
      const selected = node.children.find((child) => child.name === 'option' && 'selected' in child.attribs);
      const defaultValue = selected && (selected.attribs.value ?? selected.children.map((child) => child.data ?? '').join(''));
      return <select {...attributesToProps(node.attribs)} defaultValue={defaultValue}>
        {domToReact(node.children, options)}
      </select>;
    }
    if (node.name === 'option' && 'selected' in node.attribs) {
      const { selected, ...attributes } = node.attribs;
      return <option {...attributesToProps(attributes)}>{domToReact(node.children, options)}</option>;
    }
  },
};

// Existing layouts use HTML templates. React mounts them while retaining native
// control defaults and the original controller's targeted form updates.
export const Template = memo(function Template({ markup }) {
  return markup ? <Fragment>{parse(markup, options)}</Fragment> : null;
});

const argumentValues = {
  event: (event) => event,
  this: (_, element) => element,
  'this.value': (_, element) => element.value,
  'this.checked': (_, element) => element.checked,
  'this.form': (_, element) => element.form,
  'this.form.elements.type.value': (_, element) => element.form.elements.type.value,
  true: () => true,
  false: () => false,
  null: () => null,
};

export function bindActions(root, actions) {
  for (const name of ['click', 'change', 'input', 'submit']) {
    const attribute = 'data-spotto-' + name;
    root.addEventListener(name, (event) => {
      const handlers = [];
      // A control and its containing form can each handle the same event.
      for (let element = event.target; element && element !== root; element = element.parentElement) {
        const command = element.getAttribute(attribute);
        if (command) handlers.push([element, command]);
      }
      for (const [element, command] of handlers) {
        const [, action, parameters] = /^([a-zA-Z]+)\((.*)\)$/.exec(command) || [];
        if (!action || !Object.hasOwn(actions, action)) {
          throw new Error('Unknown Spotto action: ' + command);
        }
        const tokens = parameters.match(/'[^']*'|[^,\s]+/g) || [];
        const args = tokens.map((token) => {
          if (token.startsWith("'")) return token.slice(1, -1);
          if (Object.hasOwn(argumentValues, token)) return argumentValues[token](event, element);
          if (/^-?\d+$/.test(token)) return Number(token);
          throw new Error('Invalid Spotto action argument: ' + token);
        });
        actions[action](...args);
      }
    });
  }
}
