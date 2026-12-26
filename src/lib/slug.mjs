// Turns a content filename into its URL slug. Valid ASCII slugs are returned unchanged, so existing URLs are stable.
const cyrillic = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ж:'zh',з:'z',и:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sht',ъ:'a',ы:'y',ь:'y',э:'e',ю:'yu',я:'ya'};
export function toSlug(name) {
  return name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[а-я]/g,letter=>cyrillic[letter])
    .replace(/[^a-z0-9/]+/g,'-').replace(/^-+|-+$/g,'');
}
