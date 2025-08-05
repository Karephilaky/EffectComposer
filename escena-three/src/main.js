import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { FXAAPass } from 'three/examples/jsm/postprocessing/FXAAPass.js'

let scene, camera, renderer, composer
let bloomPass, fxaaPass

init()
animate()

function init() {
  scene = new THREE.Scene()

  camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(0, 2, 6)

  renderer = new THREE.WebGLRenderer({ antialias: false })
  renderer.setSize(window.innerWidth, window.innerHeight)
  document.body.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true

  scene.add(new THREE.AmbientLight(0xffffff, 0.6))
  const dirLight = new THREE.DirectionalLight(0xffffff, 1)
  dirLight.position.set(5, 10, 7.5)
  scene.add(dirLight)

  // Modelos OBJ
  const loader = new OBJLoader()
  loadOBJModel(loader, '/models/AlienAnimal.obj', { x: 0, y: 0, z: 0 }, 0.4)
  loadOBJModel(loader, '/models/car.obj', { x: 2, y: 0, z: -1 }, 0.5)
  loadOBJModel(loader, '/models/rp_dennis_posed_004_30k.OBJ', { x: -2, y: 0, z: 1 }, 0.05)

  // 🔆 Esfera luminosa para mostrar Bloom
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x000000,
      emissive: 0xffffaa,
      emissiveIntensity: 10
    })
  )
  glow.position.set(0, 2, 0)
  scene.add(glow)

  // 🎨 Postprocesado
  const renderPass = new RenderPass(scene, camera)
  bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    1.5, // intensidad inicial
    0.4,
    0.85
  )
  fxaaPass = new FXAAPass()
  fxaaPass.material.uniforms['resolution'].value.set(1 / window.innerWidth, 1 / window.innerHeight)

  composer = new EffectComposer(renderer)
  composer.addPass(renderPass)
  composer.addPass(bloomPass)
  composer.addPass(fxaaPass)

  // 🧪 Checkboxes y slider
  document.getElementById('bloomCheckbox').addEventListener('change', (e) => {
    bloomPass.enabled = e.target.checked
  })
  document.getElementById('fxaaCheckbox').addEventListener('change', (e) => {
    fxaaPass.enabled = e.target.checked
  })
  document.getElementById('bloomStrength').addEventListener('input', (e) => {
    bloomPass.strength = parseFloat(e.target.value)
  })

  scene.background = new THREE.Color(0x101020)

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
    composer.setSize(window.innerWidth, window.innerHeight)
    fxaaPass.material.uniforms['resolution'].value.set(1 / window.innerWidth, 1 / window.innerHeight)
  })
}

function loadOBJModel(loader, path, position, scale) {
  loader.load(
    path,
    (object) => {
      object.position.set(position.x, position.y, position.z)
      object.scale.set(scale, scale, scale)
      scene.add(object)
    },
    undefined,
    (error) => {
      console.error(`Error al cargar ${path}`, error)
    }
  )
}

function animate() {
  requestAnimationFrame(animate)
  composer.render()
}
