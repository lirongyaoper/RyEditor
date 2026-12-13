/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from '../core.js';


export default function makeMarkdownTable (node, globals) {
  let txt = '';
  const tableArray = [[], []];
  const headings   = node.querySelectorAll('thead>tr>th');
  const rows       = node.querySelectorAll('tbody>tr');
  let i;
  let ii;
  for (i = 0; i < headings.length; ++i) {
    const headContent = showdown.subParser('makeMarkdown.tableCell')(headings[i], globals);
    let allign = '---';

    if (headings[i].hasAttribute('style')) {
      const style = headings[i].getAttribute('style').toLowerCase().replace(/\s/g, '');
      switch (style) {
        case 'text-align:left;':
          allign = ':---';
          break;
        case 'text-align:right;':
          allign = '---:';
          break;
        case 'text-align:center;':
          allign = ':---:';
          break;
      }
    }
    tableArray[0][i] = headContent.trim();
    tableArray[1][i] = allign;
  }

  for (i = 0; i < rows.length; ++i) {
    const r = tableArray.push([]) - 1;
    const cols = rows[i].getElementsByTagName('td');

    for (ii = 0; ii < headings.length; ++ii) {
      let cellContent = ' ';
      if (typeof cols[ii] !== 'undefined') {
        cellContent = showdown.subParser('makeMarkdown.tableCell')(cols[ii], globals);
      }
      tableArray[r].push(cellContent);
    }
  }

  let cellSpacesCount = 3;
  for (i = 0; i < tableArray.length; ++i) {
    for (ii = 0; ii < tableArray[i].length; ++ii) {
      const strLen = tableArray[i][ii].length;
      if (strLen > cellSpacesCount) {
        cellSpacesCount = strLen;
      }
    }
  }

  for (i = 0; i < tableArray.length; ++i) {
    for (ii = 0; ii < tableArray[i].length; ++ii) {
      if (i === 1) {
        if (tableArray[i][ii].slice(-1) === ':') {
          tableArray[i][ii] = tableArray[i][ii].slice(-1).padEnd(cellSpacesCount - 1, '-') + ':';
        } else {
          tableArray[i][ii] = tableArray[i][ii].padEnd(cellSpacesCount, '-');
        }
      } else {
        tableArray[i][ii] = tableArray[i][ii].padEnd(cellSpacesCount);
      }
    }
    txt += '| ' + tableArray[i].join(' | ') + ' |\n';
  }

  return txt.trim();
}
