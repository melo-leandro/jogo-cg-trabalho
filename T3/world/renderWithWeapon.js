import { CAMADA_ARMA } from "../models/gun.js";

const preparedScenes = new WeakSet();

function prepareWeaponLights(scene) {
    if (preparedScenes.has(scene)) return;
    scene.traverse((object) => {
        if (object.isLight) object.layers.enable(CAMADA_ARMA);
    });
    preparedScenes.add(scene);
}

// extra: outro objeto desenhado na camada da arma (o escudo)
export function renderWithWeapon(renderer, scene, camera, arma, extra = null) {
    const camadasOriginais = camera.layers.mask;

    camera.layers.set(0);
    renderer.render(scene, camera);

    if (arma.visible || extra?.visible) {
        prepareWeaponLights(scene);

        const autoClear = renderer.autoClear;
        const atualizarSombras = renderer.shadowMap.autoUpdate;
        const fundo = scene.background;

        renderer.autoClear = false;
        renderer.shadowMap.autoUpdate = false;
        scene.background = null;              
        renderer.clearDepth();

        camera.layers.set(CAMADA_ARMA);
        renderer.render(scene, camera);

        renderer.autoClear = autoClear;
        renderer.shadowMap.autoUpdate = atualizarSombras;
        scene.background = fundo;
    }

    camera.layers.mask = camadasOriginais;
}
