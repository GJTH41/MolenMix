// Conservative interoperable write subset for XR18 scribble strips.
// Reads retain the exact hardware name; writes never silently truncate UTF-8.
export const XR18_NAME_LIMIT=12;
export function nameError(name:string):string|null{
  if(!/^[\x20-\x7e]*$/.test(name))return 'Gebruik letters, cijfers en gewone leestekens (ASCII). Accenten en emoji zijn hier niet beschikbaar.';
  if(name.length>XR18_NAME_LIMIT)return `Maximaal ${XR18_NAME_LIMIT} tekens voor de gedeelde mixernaam.`;
  return null;
}
export const XR18_COLORS=['#b4c9d8','#ff454f','#85ef35','#ffe225','#489dff','#e459ff','#19e2e4','#f2f7ff','#b4c9d8','#ff454f','#85ef35','#ffe225','#489dff','#e459ff','#19e2e4','#f2f7ff'];
