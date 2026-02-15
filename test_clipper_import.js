import * as ClipperLib from 'clipper2-js';

console.log("Testing Clipper Import...");
console.log("ClipperLib Type:", typeof ClipperLib);
console.log("Keys:", Object.keys(ClipperLib));

try {
    if (ClipperLib.Clipper) {
        console.log("Found ClipperLib.Clipper");
    } else if (ClipperLib.default && ClipperLib.default.Clipper) {
        console.log("Found ClipperLib.default.Clipper");
    } else {
        console.log("Clipper NOT found in expected paths");
    }
} catch (e) {
    console.error("Error:", e);
}
