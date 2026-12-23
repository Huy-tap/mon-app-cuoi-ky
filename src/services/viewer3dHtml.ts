import { type ModelHotspot } from '../data/exhibitModels3d';

/**
 * Generates self-contained offline WebGL HTML for the Dấu Việt 3D Viewer (Screens 38–42).
 * Loads offline `three.js` and `model.js` from the same local cache directory.
 * Features luxury dark obsidian-teal gallery lighting, smooth OrbitControls,
 * animated camera focus on hotspots, and golden SVG leader lines.
 */
export function buildMuseum3dHtml(hotspots: ModelHotspot[]): string {
  const hotspotsJson = JSON.stringify(hotspots);

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #0B1214;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      touch-action: none;
      user-select: none;
    }
    #canvas-container {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    #leader-svg {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: visible;
    }
    #hotspots-layer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .hotspot-pin {
      position: absolute;
      width: 32px;
      height: 32px;
      margin-left: -16px;
      margin-top: -16px;
      border-radius: 50%;
      background: rgba(16, 22, 24, 0.88);
      border: 2px solid #DDA853;
      color: #F5F0E6;
      font-size: 13.5px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55);
      pointer-events: auto;
      cursor: pointer;
      transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;
    }
    .hotspot-pin.active {
      background: #DDA853;
      border-color: #FFF3D1;
      color: #111415;
      transform: scale(1.18);
      box-shadow: 0 0 18px rgba(221, 168, 83, 0.65);
    }
    .hotspot-pin.hidden {
      display: none;
    }
  </style>
</head>
<body>
  <div id="canvas-container"></div>
  <svg id="leader-svg"></svg>
  <div id="hotspots-layer"></div>

  <script>
    function postToRN(payload) {
      try {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      } catch (e) {}
    }
    window.onerror = function(msg, src, line) {
      postToRN({ type: 'ERROR', message: String(msg) + ' (line ' + line + ')' });
    };
  </script>

  <script src="three.js"></script>
  <script src="model.js"></script>

  <script>
    (function() {
      if (!window.THREE || !window.GLTFLoader || !window.OrbitControls) {
        postToRN({ type: 'ERROR', message: 'Không thể nạp thư viện Three.js ngoại tuyến.' });
        return;
      }
      if (!window.__GLB_B64) {
        postToRN({ type: 'ERROR', message: 'Không tìm thấy dữ liệu mô hình 3D.' });
        return;
      }

      var THREE = window.THREE;
      var GLTFLoader = window.GLTFLoader;
      var OrbitControls = window.OrbitControls;
      var HOTSPOTS = ${hotspotsJson};

      var container = document.getElementById('canvas-container');
      var hotspotsLayer = document.getElementById('hotspots-layer');
      var leaderSvg = document.getElementById('leader-svg');

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b1214);

      var camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 100);
      var defaultCamPos = new THREE.Vector3(0, 1.25, 4.15);
      var defaultTarget = new THREE.Vector3(0, -0.22, 0);
      camera.position.copy(defaultCamPos);

      var renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
        });
      } catch (err) {
        postToRN({ type: 'ERROR', message: 'Thiết bị không hỗ trợ WebGL: ' + err.message });
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      if (THREE.ACESFilmicToneMapping) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
      }
      container.appendChild(renderer.domElement);

      var controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 1.05;
      controls.maxDistance = 12.0;
      controls.autoRotate = false;
      controls.autoRotateSpeed = 1.6;
      controls.target.copy(defaultTarget);

      // Luxury museum warm spotlight + teal rim light
      var hemiLight = new THREE.HemisphereLight(0xfff4df, 0x162b2e, 1.55);
      scene.add(hemiLight);

      var keyLight = new THREE.DirectionalLight(0xffebc8, 2.35);
      keyLight.position.set(3.5, 5.5, 4.0);
      scene.add(keyLight);

      var fillLight = new THREE.DirectionalLight(0x9bd3d6, 1.05);
      fillLight.position.set(-4.0, 2.0, -2.5);
      scene.add(fillLight);

      var rimLight = new THREE.DirectionalLight(0xdda853, 0.9);
      rimLight.position.set(0.0, 2.5, -4.5);
      scene.add(rimLight);

      // Subtle museum display ring beneath model
      var ringGeo = new THREE.RingGeometry(0.88, 0.91, 64);
      var ringMat = new THREE.MeshBasicMaterial({
        color: 0xdda853,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      });
      var baseRing = new THREE.Mesh(ringGeo, ringMat);
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = -0.82;
      scene.add(baseRing);

      var hotspotNodes = [];
      var activeHotspotId = null;
      var showHotspots = true;

      // Smooth camera lerp animation state
      var animStartPos = null;
      var animEndPos = null;
      var animStartTarget = null;
      var animEndTarget = null;
      var animStartTime = 0;
      var animDuration = 520;

      function animateCameraTo(posVec, targetVec) {
        animStartPos = camera.position.clone();
        animEndPos = posVec.clone();
        animStartTarget = controls.target.clone();
        animEndTarget = targetVec.clone();
        animStartTime = performance.now();
      }

      controls.addEventListener('start', function() {
        // Stop camera transition if user manually grabs the model
        animStartPos = null;
        postToRN({ type: 'USER_INTERACTED' });
      });

      function createHotspots(sizeVec) {
        hotspotsLayer.innerHTML = '';
        hotspotNodes = [];
        HOTSPOTS.forEach(function(item) {
          var el = document.createElement('button');
          el.className = 'hotspot-pin';
          el.textContent = String(item.number);
          el.addEventListener('click', function(ev) {
            ev.stopPropagation();
            focusHotspotInternal(item.id, true);
          });
          hotspotsLayer.appendChild(el);

          var worldPos = new THREE.Vector3(
            item.nx * sizeVec.x,
            item.ny * sizeVec.y,
            item.nz * sizeVec.z
          );
          hotspotNodes.push({ id: item.id, item: item, el: el, pos: worldPos });
        });
      }

      function focusHotspotInternal(id, notifyRN) {
        activeHotspotId = id;
        hotspotNodes.forEach(function(node) {
          if (node.id === id) {
            node.el.classList.add('active');
            var camTarget = node.pos.clone();
            var camDest = new THREE.Vector3(
              node.item.camX,
              node.item.camY,
              node.item.camZ
            );
            animateCameraTo(camDest, camTarget);
          } else {
            node.el.classList.remove('active');
          }
        });
        if (notifyRN) {
          postToRN({ type: 'HOTSPOT_SELECT', id: id });
        }
      }

      function updateHotspotsScreenPos() {
        var w = window.innerWidth;
        var h = window.innerHeight;
        var proj = new THREE.Vector3();
        var svgContent = '';

        hotspotNodes.forEach(function(node) {
          if (!showHotspots) {
            node.el.classList.add('hidden');
            return;
          }
          // When one hotspot is active, emphasize it with a crisp golden leader line
          if (activeHotspotId && node.id !== activeHotspotId) {
            node.el.classList.add('hidden');
            return;
          }
          proj.copy(node.pos).project(camera);
          if (proj.z > 1) {
            node.el.classList.add('hidden');
            return;
          }
          var anchorX = (proj.x * 0.5 + 0.5) * w;
          var anchorY = (-proj.y * 0.5 + 0.5) * h;

          if (activeHotspotId && node.id === activeHotspotId) {
            var pinX = Math.min(w - 44, Math.max(44, anchorX + 64));
            var pinY = Math.max(135, anchorY - 72);
            node.el.classList.remove('hidden');
            node.el.style.left = pinX + 'px';
            node.el.style.top = pinY + 'px';

            svgContent +=
              '<line x1="' + anchorX.toFixed(1) + '" y1="' + anchorY.toFixed(1) +
              '" x2="' + pinX.toFixed(1) + '" y2="' + pinY.toFixed(1) +
              '" stroke="#DDA853" stroke-width="1.8" stroke-linecap="round" />' +
              '<circle cx="' + anchorX.toFixed(1) + '" cy="' + anchorY.toFixed(1) +
              '" r="4.2" fill="#DDA853" stroke="#FFF3D1" stroke-width="1.5" />';
          } else {
            node.el.classList.remove('hidden');
            node.el.style.left = anchorX.toFixed(1) + 'px';
            node.el.style.top = anchorY.toFixed(1) + 'px';
          }
        });

        leaderSvg.innerHTML = svgContent;
      }

      function animate() {
        requestAnimationFrame(animate);

        if (animStartPos && animEndPos && animStartTarget && animEndTarget) {
          var elapsed = performance.now() - animStartTime;
          var t = Math.min(1, elapsed / animDuration);
          // Smooth easeOutCubic
          var ease = 1 - Math.pow(1 - t, 3);
          camera.position.lerpVectors(animStartPos, animEndPos, ease);
          controls.target.lerpVectors(animStartTarget, animEndTarget, ease);
          if (t >= 1) {
            animStartPos = null;
          }
        }

        controls.update();
        renderer.render(scene, camera);
        updateHotspotsScreenPos();
      }

      try {
        var binaryStr = atob(window.__GLB_B64);
        window.__GLB_B64 = null;
        var len = binaryStr.length;
        var bytes = new Uint8Array(len);
        for (var i = 0; i < len; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        var loader = new GLTFLoader();
        loader.parse(
          bytes.buffer,
          '',
          function(gltf) {
            var model = gltf.scene;

            var box = new THREE.Box3().setFromObject(model);
            var size = new THREE.Vector3();
            var center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            var maxDim = Math.max(size.x, size.y, size.z) || 1;
            var scale = 1.55 / maxDim;
            model.scale.setScalar(scale);

            box.setFromObject(model);
            box.getSize(size);
            box.getCenter(center);

            model.position.x -= center.x;
            model.position.z -= center.z;
            model.position.y -= center.y;

            baseRing.position.y = -size.y / 2 - 0.05;

            scene.add(model);
            createHotspots(size);
            animate();
            postToRN({ type: 'MODEL_LOADED' });
          },
          function(err) {
            postToRN({
              type: 'ERROR',
              message: 'Lỗi giải mã GLB: ' + (err && err.message ? err.message : String(err)),
            });
          }
        );
      } catch (err) {
        postToRN({ type: 'ERROR', message: 'Lỗi đọc dữ liệu 3D: ' + err.message });
      }

      window.__focusHotspot = function(id) {
        focusHotspotInternal(id, false);
      };
      window.__clearHotspot = function() {
        activeHotspotId = null;
        hotspotNodes.forEach(function(n) { n.el.classList.remove('active'); });
        animateCameraTo(defaultCamPos, defaultTarget);
      };
      window.__resetCamera = function() {
        activeHotspotId = null;
        hotspotNodes.forEach(function(n) { n.el.classList.remove('active'); });
        controls.autoRotate = false;
        animateCameraTo(defaultCamPos, defaultTarget);
      };
      window.__setAutoRotate = function(enabled) {
        controls.autoRotate = Boolean(enabled);
      };

      window.addEventListener('resize', function() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });
    })();
  </script>
</body>
</html>`;
}
