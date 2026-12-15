// Avoid replacing text nodes or invalidating CSS on unchanged HUD updates.
export function hudText(node,value){
 if(node.textContent!==value)node.textContent=value
}
export function hudHidden(node,value){
 if(node.hidden!==!!value)node.hidden=!!value
}
