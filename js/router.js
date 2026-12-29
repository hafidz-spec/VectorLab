export function getRoute(){return location.hash.slice(1).replace(/\\/+$/,'')||'/home';}
