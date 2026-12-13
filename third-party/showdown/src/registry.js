/* showdown 本包维护版(由上游 2.1.0 改造而来);改了什么、为什么,见 third-party/showdown/PATCHES.md */
import { showdown } from './core.js';
import anchors from './subparsers/anchors.js';
import autoLinks from './subparsers/autoLinks.js';
import simplifiedAutoLinks from './subparsers/simplifiedAutoLinks.js';
import blockGamut from './subparsers/blockGamut.js';
import blockQuotes from './subparsers/blockQuotes.js';
import codeBlocks from './subparsers/codeBlocks.js';
import codeSpans from './subparsers/codeSpans.js';
import completeHTMLDocument from './subparsers/completeHTMLDocument.js';
import detab from './subparsers/detab.js';
import ellipsis from './subparsers/ellipsis.js';
import emoji from './subparsers/emoji.js';
import encodeAmpsAndAngles from './subparsers/encodeAmpsAndAngles.js';
import encodeBackslashEscapes from './subparsers/encodeBackslashEscapes.js';
import encodeCode from './subparsers/encodeCode.js';
import escapeSpecialCharsWithinTagAttributes from './subparsers/escapeSpecialCharsWithinTagAttributes.js';
import githubCodeBlocks from './subparsers/githubCodeBlocks.js';
import hashBlock from './subparsers/hashBlock.js';
import hashCodeTags from './subparsers/hashCodeTags.js';
import hashElement from './subparsers/hashElement.js';
import hashHTMLBlocks from './subparsers/hashHTMLBlocks.js';
import hashHTMLSpans from './subparsers/hashHTMLSpans.js';
import unhashHTMLSpans from './subparsers/unhashHTMLSpans.js';
import hashPreCodeTags from './subparsers/hashPreCodeTags.js';
import headers from './subparsers/headers.js';
import horizontalRule from './subparsers/horizontalRule.js';
import images from './subparsers/images.js';
import italicsAndBold from './subparsers/italicsAndBold.js';
import lists from './subparsers/lists.js';
import metadata from './subparsers/metadata.js';
import outdent from './subparsers/outdent.js';
import paragraphs from './subparsers/paragraphs.js';
import runExtension from './subparsers/runExtension.js';
import spanGamut from './subparsers/spanGamut.js';
import strikethrough from './subparsers/strikethrough.js';
import stripLinkDefinitions from './subparsers/stripLinkDefinitions.js';
import tables from './subparsers/tables.js';
import underline from './subparsers/underline.js';
import unescapeSpecialChars from './subparsers/unescapeSpecialChars.js';
import makeMarkdownBlockquote from './subparsers/makeMarkdown-blockquote.js';
import makeMarkdownCodeBlock from './subparsers/makeMarkdown-codeBlock.js';
import makeMarkdownCodeSpan from './subparsers/makeMarkdown-codeSpan.js';
import makeMarkdownEmphasis from './subparsers/makeMarkdown-emphasis.js';
import makeMarkdownHeader from './subparsers/makeMarkdown-header.js';
import makeMarkdownHr from './subparsers/makeMarkdown-hr.js';
import makeMarkdownImage from './subparsers/makeMarkdown-image.js';
import makeMarkdownLinks from './subparsers/makeMarkdown-links.js';
import makeMarkdownList from './subparsers/makeMarkdown-list.js';
import makeMarkdownListItem from './subparsers/makeMarkdown-listItem.js';
import makeMarkdownNode from './subparsers/makeMarkdown-node.js';
import makeMarkdownParagraph from './subparsers/makeMarkdown-paragraph.js';
import makeMarkdownPre from './subparsers/makeMarkdown-pre.js';
import makeMarkdownStrikethrough from './subparsers/makeMarkdown-strikethrough.js';
import makeMarkdownStrong from './subparsers/makeMarkdown-strong.js';
import makeMarkdownTable from './subparsers/makeMarkdown-table.js';
import makeMarkdownTableCell from './subparsers/makeMarkdown-tableCell.js';
import makeMarkdownTxt from './subparsers/makeMarkdown-txt.js';

/** 内置子解析器,按上游的注册次序 */
const BUILTIN_SUBPARSERS = [
  ['anchors', anchors],
  ['autoLinks', autoLinks],
  ['simplifiedAutoLinks', simplifiedAutoLinks],
  ['blockGamut', blockGamut],
  ['blockQuotes', blockQuotes],
  ['codeBlocks', codeBlocks],
  ['codeSpans', codeSpans],
  ['completeHTMLDocument', completeHTMLDocument],
  ['detab', detab],
  ['ellipsis', ellipsis],
  ['emoji', emoji],
  ['encodeAmpsAndAngles', encodeAmpsAndAngles],
  ['encodeBackslashEscapes', encodeBackslashEscapes],
  ['encodeCode', encodeCode],
  ['escapeSpecialCharsWithinTagAttributes', escapeSpecialCharsWithinTagAttributes],
  ['githubCodeBlocks', githubCodeBlocks],
  ['hashBlock', hashBlock],
  ['hashCodeTags', hashCodeTags],
  ['hashElement', hashElement],
  ['hashHTMLBlocks', hashHTMLBlocks],
  ['hashHTMLSpans', hashHTMLSpans],
  ['unhashHTMLSpans', unhashHTMLSpans],
  ['hashPreCodeTags', hashPreCodeTags],
  ['headers', headers],
  ['horizontalRule', horizontalRule],
  ['images', images],
  ['italicsAndBold', italicsAndBold],
  ['lists', lists],
  ['metadata', metadata],
  ['outdent', outdent],
  ['paragraphs', paragraphs],
  ['runExtension', runExtension],
  ['spanGamut', spanGamut],
  ['strikethrough', strikethrough],
  ['stripLinkDefinitions', stripLinkDefinitions],
  ['tables', tables],
  ['underline', underline],
  ['unescapeSpecialChars', unescapeSpecialChars],
  ['makeMarkdown.blockquote', makeMarkdownBlockquote],
  ['makeMarkdown.codeBlock', makeMarkdownCodeBlock],
  ['makeMarkdown.codeSpan', makeMarkdownCodeSpan],
  ['makeMarkdown.emphasis', makeMarkdownEmphasis],
  ['makeMarkdown.header', makeMarkdownHeader],
  ['makeMarkdown.hr', makeMarkdownHr],
  ['makeMarkdown.image', makeMarkdownImage],
  ['makeMarkdown.links', makeMarkdownLinks],
  ['makeMarkdown.list', makeMarkdownList],
  ['makeMarkdown.listItem', makeMarkdownListItem],
  ['makeMarkdown.node', makeMarkdownNode],
  ['makeMarkdown.paragraph', makeMarkdownParagraph],
  ['makeMarkdown.pre', makeMarkdownPre],
  ['makeMarkdown.strikethrough', makeMarkdownStrikethrough],
  ['makeMarkdown.strong', makeMarkdownStrong],
  ['makeMarkdown.table', makeMarkdownTable],
  ['makeMarkdown.tableCell', makeMarkdownTableCell],
  ['makeMarkdown.txt', makeMarkdownTxt],
];

for (const [name, fn] of BUILTIN_SUBPARSERS) showdown.subParser(name, fn);
