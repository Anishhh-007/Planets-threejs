import gsap from 'gsap'
import './style.css'
import * as THREE from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

const scene = new THREE.Scene()
const sphereMesh = []
const spheres = new THREE.Group()
scene.add(spheres)

const camera = new THREE.PerspectiveCamera(
  30,
  window.innerWidth / window.innerHeight,
  0.1,
  100
)

const loader = new RGBELoader()
loader.load(
  'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/grasslands_sunset_1k.hdr',
  function (texture) {
    texture.mapping = THREE.EquirectangularReflectionMapping
    scene.environment = texture
  }
)



const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById('canvas'),
  antialias: true
})

renderer.setSize(window.innerWidth, window.innerHeight)
renderer.setPixelRatio(window.devicePixelRatio)

const textures = ['./csilla/color.png', './earth/map.jpg', './venus/map.jpg', './volcanic/color.png']
const radius = 1.75
const segments = 64
const orbitRad = 4.2

const starTexture = new THREE.TextureLoader().load('./stars.jpg')
const starGeometry = new THREE.SphereGeometry(50, 64, 64)
const starMaterial = new THREE.MeshBasicMaterial({
  map: starTexture,
  side: THREE.BackSide
})

const starSphere = new THREE.Mesh(starGeometry, starMaterial)
scene.add(starSphere)

for (let i = 0; i < 4; i++) {

  const textureLoader = new THREE.TextureLoader()
  const texture = textureLoader.load(textures[i])
  const geometry = new THREE.SphereGeometry(radius, segments, segments)
  const material = new THREE.MeshStandardMaterial({ map: texture })
  const sphere = new THREE.Mesh(geometry, material)

 sphereMesh.push(sphere)
  const angle = (i / 4) * Math.PI * 2
  sphere.position.z = orbitRad * Math.sin(angle)
  sphere.position.x = orbitRad * Math.cos(angle)

  spheres.add(sphere)
}


spheres.rotation.x = 0.25
spheres.position.y = -0.75
camera.position.z = 10

let lastWheelTime = 0
const throttleDelay = 2000
let scrollCount = null

const throttleWheel = (event) => {
  const currentTime = Date.now()
  if (currentTime - lastWheelTime >= throttleDelay) {
    lastWheelTime = currentTime

  scrollCount = (scrollCount + 1) % 4

  const headings = document.querySelectorAll(".heading")
    gsap.to(headings, {
      y:`-=${100}%`,
      duration: 1,
      ease: 'expo.inOut'
    })

  gsap.to(spheres.rotation, {
    y: `+=${Math.PI / 2}`,
    duration: 1.5,
    ease: 'expo.inOut'
  })


    if(scrollCount === 0) {
      gsap.to(headings , {
        duration : 1,
        y : `-${5}%`,
        ease : "power2.inOut"
      })
    }
  }

}
window.addEventListener("wheel", throttleWheel)
const clock = new THREE.Clock()
function animate() {
  requestAnimationFrame(animate)
  for(let i = 0 ; i < sphereMesh.length ; i++){
    const sphere = sphereMesh[i]
    sphere.rotation.y = clock.getElapsedTime() * 0.02
  }
  renderer.render(scene, camera)
}
animate()

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})