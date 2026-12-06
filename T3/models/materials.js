import * as THREE from "three";
import { loadingManager } from "../core/loadingManager.js";

const loader = new THREE.TextureLoader(loadingManager);

export function loadTexture(file, colorSpace = THREE.SRGBColorSpace) {
    const texture = loader.load(`./assets/textures/${file}`);
    texture.colorSpace = colorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
}

export const stoneMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("stonewall.jpg"),
    normalMap: loadTexture("stonewall-normal.jpg", THREE.NoColorSpace),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.94
});
export const foundationMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("rockWall_original.jpg"),
    normalMap: loadTexture("rockWall_Normal.jpg", THREE.NoColorSpace),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.97
});
export const gravelMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("Pebbles_002_COLOR.jpg"),
    normalMap: loadTexture("Pebbles_002_NRM.jpg", THREE.NoColorSpace),
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughness: 0.96
});

export const grassMap = loadTexture("grass.jpg");
export const woodMap = loadTexture("wood.png");
const darkSurfaceMap = loadTexture("darkcement.jpg");

export const timberMaterial = new THREE.MeshStandardMaterial({
    map: woodMap, color: "#9e764e", roughness: 0.88
});
export const pavingMaterial = new THREE.MeshStandardMaterial({
    map: darkSurfaceMap, color: "#a9a292", roughness: 0.95
});
const floorWoodMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("floorWood.jpg"), roughness: 0.88
});
// Apenas a face superior (+Y) recebe madeira. As laterais e o teto continuam minerais.
export const interiorFloorMaterials = [
    pavingMaterial, pavingMaterial, floorWoodMaterial, pavingMaterial, pavingMaterial, pavingMaterial
];
export const interiorWallMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("cantaria-interna.jpg"),
    normalMap: loadTexture("cantaria-normal.jpg", THREE.NoColorSpace),
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughness: 0.95
});
export const plasterMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("plaster.jpg"),
    normalMap: loadTexture("plaster_normal.jpg", THREE.NoColorSpace),
    normalScale: new THREE.Vector2(0.4, 0.4),
    roughness: 0.95
});
export const ironMaterial = new THREE.MeshStandardMaterial({
    map: darkSurfaceMap, color: "#d2e2f3", roughness: 0.33, metalness: 0.26
});

// As primitivas normalizam as UVs; a escala em unidades evita esticar o mesmo mosaico em peças de tamanhos diferentes.
export function tileUVs(geometry, tileSize) {
    const { uv, normal } = geometry.attributes;
    const { width, height, depth, radius, radiusTop, thetaLength } = geometry.parameters;

    for (let i = 0; i < uv.count; i++) {
        let widthU = 1;
        let heightV = 1;
        if (geometry.type === "BoxGeometry") {
            widthU = normal.getX(i) !== 0 ? depth : width;
            heightV = normal.getY(i) !== 0 ? depth : height;
        } else if (geometry.type === "CylinderGeometry") {
            const cap = Math.abs(normal.getY(i)) === 1;
            if (cap) {
                widthU = heightV = 2 * radiusTop;
            } else {
                widthU = thetaLength * radiusTop;
                // Fechar a volta em um número inteiro de repetições faz as bordas do mapa coincidirem.
                if (thetaLength === 2 * Math.PI) widthU = Math.max(1, Math.round(widthU / tileSize)) * tileSize;
                heightV = height;
            }
        } else if (geometry.type === "PlaneGeometry") {
            widthU = width;
            heightV = height;
        } else if (geometry.type === "CircleGeometry") {
            widthU = heightV = 2 * radius;
        }
        uv.setXY(i, uv.getX(i) * widthU / tileSize, uv.getY(i) * heightV / tileSize);
    }
    uv.needsUpdate = true;
    return geometry;
}

export function tileSurfaces(group, tileSize, ...materials) {
    const geometries = new Set();
    group.traverse(({ geometry, material }) => {
        // As geometrias resultantes do CSG herdam as UVs dos sólidos originais.
        if (geometry?.parameters && materials.includes(material)) geometries.add(geometry);
    });
    for (const geometry of geometries) tileUVs(geometry, tileSize);
}
