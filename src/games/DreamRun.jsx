import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import anaPhoto from '../assets/members/ana.jpg'
import carmenPhoto from '../assets/members/carmen.jpg'
import ianPhoto from '../assets/members/ian.jpg'
import jiwooPhoto from '../assets/members/jiwoo.jpg'
import juunPhoto from '../assets/members/juun.jpg'
import stellaPhoto from '../assets/members/stella.jpg'
import yeonPhoto from '../assets/members/yeon.jpg'
import yuhaPhoto from '../assets/members/yuha.jpg'

const MEMBERS = [
  { id: 'carmen', name: 'Carmen', photo: carmenPhoto, outfit: 0xe5a0b5, hair: 0x382c42, accent: 0xffdfaa, style: 'long' },
  { id: 'jiwoo', name: 'Jiwoo', photo: jiwooPhoto, outfit: 0x91b5d4, hair: 0x302b38, accent: 0xd8efff, style: 'bob' },
  { id: 'yuha', name: 'Yuha', photo: yuhaPhoto, outfit: 0xb3a0d8, hair: 0x49352f, accent: 0xf1d7ff, style: 'waves' },
  { id: 'stella', name: 'Stella', photo: stellaPhoto, outfit: 0x91c9b9, hair: 0x342b2b, accent: 0xffe3a9, style: 'long' },
  { id: 'juun', name: 'Juun', photo: juunPhoto, outfit: 0xe6b38c, hair: 0x49342c, accent: 0xffe7c7, style: 'layers' },
  { id: 'ana', name: 'A-na', photo: anaPhoto, outfit: 0xd5a0c8, hair: 0x292632, accent: 0xffd7e8, style: 'ponytail' },
  { id: 'ian', name: 'Ian', photo: ianPhoto, outfit: 0x9ba9d9, hair: 0x493b35, accent: 0xe3e6ff, style: 'waves' },
  { id: 'yeon', name: 'Ye-on', photo: yeonPhoto, outfit: 0xc2b28d, hair: 0x3a302c, accent: 0xffe6bd, style: 'bob' }
]

const STORE = 's2u-dream-run-v1'

function getBest() {
  try {
    return Number(JSON.parse(localStorage.getItem(STORE))?.best || 0)
  } catch {
    return 0
  }
}

function material(color, roughness = 0.65, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

function makeBox(w, h, d, mat, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function makeCrystal() {
  const group = new THREE.Group()
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.48, 0),
    new THREE.MeshStandardMaterial({
      color: 0x8cf5ef,
      emissive: 0x238f9a,
      emissiveIntensity: 1.2,
      metalness: 0.35,
      roughness: 0.18
    })
  )
  crystal.scale.set(0.8, 1.35, 0.8)
  group.add(crystal)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.035, 8, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffd7b0,
      emissive: 0x9a6246,
      emissiveIntensity: 0.5,
      metalness: 0.7
    })
  )
  ring.rotation.x = Math.PI / 2
  group.add(ring)
  return group
}

function makeBarrier() {
  const group = new THREE.Group()
  const base = material(0x9d456c, 0.38)
  const light = material(0xffb2c8, 0.3, 0.15)
  group.add(makeBox(2.1, 1.35, 0.65, base, 0, 0.68, 0))
  group.add(makeBox(1.8, 0.17, 0.72, light, 0, 1.15, 0))
  for (let i = -1; i <= 1; i++) {
    const stripe = makeBox(0.22, 0.9, 0.04, light, i * 0.57, 0.7, -0.35)
    group.add(stripe)
  }
  return group
}

function makeGate() {
  const group = new THREE.Group()
  const frame = material(0x718ba7, 0.3, 0.45)
  const glow = material(0xffb4cb, 0.25, 0.2)
  group.add(makeBox(0.28, 3.1, 0.35, frame, -1.05, 1.55, 0))
  group.add(makeBox(0.28, 3.1, 0.35, frame, 1.05, 1.55, 0))
  group.add(makeBox(2.4, 0.34, 0.55, glow, 0, 3.05, 0))
  group.add(makeBox(1.9, 0.09, 0.58, material(0xffe5ed), 0, 2.83, 0))
  return group
}



function prepareMemberModel(model, memberId) {
  const profile = MEMBERS.find(m => m.id === memberId) || MEMBERS[0]
  const character = model.scene
  const bones = {}
  const baseRotations = {}
  const baseQuaternions = {}

  // The source model has a -90 degree X rotation on its root bone.
  // Remove it because the character is already authored upright.
  character.traverse((item) => {
    if (item.isBone) {
      bones[item.name] = item
    }

    if (item.isMesh) {
      item.castShadow = true
      item.receiveShadow = true

      const materials = Array.isArray(item.material) ? item.material : [item.material]
      materials.forEach((source, index) => {
        if (!source) return
        const mat = source.clone()

        if (mat.name === 'MI_Hair_2') {
          mat.color.setHex(profile.hair)
        }

        if (Array.isArray(item.material)) {
          item.material[index] = mat
        } else {
          item.material = mat
        }
      })
    }
  })

  character.updateMatrixWorld(true)

  // Save the original pose so animation offsets don't destroy the rig's rest pose.
  Object.entries(bones).forEach(([name, bone]) => {
    baseRotations[name] = bone.rotation.clone()
    baseQuaternions[name] = bone.quaternion.clone()
  })

  const bounds = new THREE.Box3().setFromObject(character)
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  bounds.getSize(size)
  bounds.getCenter(center)

  const targetHeight = 2.15
  const scale = targetHeight / Math.max(size.y, 0.001)
  character.scale.setScalar(scale)
  character.position.set(
    -center.x * scale,
    -bounds.min.y * scale,
    -center.z * scale
  )

  // Face down the course, away from the approaching camera.
  character.rotation.y = Math.PI

  return { character, bones, baseRotations, baseQuaternions }
}



function animateMember(bones, base, baseQuaternions, character, time, running, sliding) {
  const phase = time * (running ? 0.014 : 0.0018)
  const wave = Math.sin(phase)
  const opposite = Math.sin(phase + Math.PI)
  const energy = running ? 1 : 0.08
  const crouch = sliding ? 0.35 : 0

  const rotate = (name, x = 0, y = 0, z = 0) => {
    const bone = bones[name]
    const original = base[name]
    if (!bone || !original) return
    bone.rotation.set(
      original.x + x,
      original.y + y,
      original.z + z,
      bone.rotation.order
    )
  }

  // Carmen's running stride.
  rotate('thigh_l', wave * 0.8 + crouch)
  rotate('thigh_r', -wave * 0.8 + crouch)
  rotate('calf_l', Math.max(0, -wave) * 0.9)
  rotate('calf_r', Math.max(0, wave) * 0.9)
  rotate('foot_l', Math.max(0, wave) * -0.2)
  rotate('foot_r', Math.max(0, -wave) * -0.2)

  // Bring the arms down from the default T-pose.
  // Opposite Z offsets bring the left and right arms toward the torso.
  rotate('clavicle_l', 0, 0, -0.12)
  rotate('clavicle_r', 0, 0, 0.12)

  // Swing the upper arms forward and backward around the character's
  // lateral axis, converted into each shoulder's local parent space.
  const setShoulderSwing = (name, zOffset, swing) => {
    const bone = bones[name]
    const original = base[name]
    const baseQuaternion = baseQuaternions[name]
    if (!bone || !original || !baseQuaternion || !bone.parent || !character) return

    const characterWorld = character.getWorldQuaternion(new THREE.Quaternion())
    const parentWorld = bone.parent.getWorldQuaternion(new THREE.Quaternion())
    const axisWorld = new THREE.Vector3(1, 0, 0).applyQuaternion(characterWorld)
    const axisParent = axisWorld.applyQuaternion(parentWorld.invert()).normalize()

    const loweredPose = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(original.x, original.y, original.z + zOffset, bone.rotation.order)
    )

    const swingRotation = new THREE.Quaternion().setFromAxisAngle(axisParent, swing)
    bone.quaternion.copy(swingRotation).multiply(loweredPose)
  }

  setShoulderSwing('upperarm_l', -0.95, opposite * 0.32 * energy)
  setShoulderSwing('upperarm_r', 0.95, -wave * 0.32 * energy)

  // Keep elbows bent rather than straight.
  rotate('lowerarm_l', -0.55 + Math.max(0, wave) * 0.18 * energy)
  rotate('lowerarm_r', -0.55 + Math.max(0, opposite) * 0.18 * energy)

  // Small wrist turns and finger curls.
  rotate('hand_l', wave * 0.08 * energy, 0, wave * 0.06 * energy)
  rotate('hand_r', opposite * 0.08 * energy, 0, opposite * 0.06 * energy)

  for (const side of ['l', 'r']) {
    const curl = running ? 0.07 + Math.sin(phase * 2) * 0.025 : 0.025
    for (const finger of ['index', 'middle', 'ring', 'pinky']) {
      for (const segment of [1, 2, 3]) {
        rotate(`${finger}_0${segment}_${side}`, curl)
      }
    }
    rotate(`thumb_01_${side}`, 0.04)
    rotate(`thumb_02_${side}`, 0.03)
    rotate(`thumb_03_${side}`, 0.02)
  }

  // Carmen's gentle torso twist and running bounce.
  rotate('pelvis', 0, wave * 0.08 * energy, 0)
  rotate('spine_01', -crouch * 0.4, wave * 0.05 * energy, 0)
  rotate('spine_02', -crouch * 0.2, -wave * 0.08 * energy, 0)
  rotate('spine_03', 0, wave * 0.06 * energy, 0)
  rotate('neck_01', 0, -wave * 0.025 * energy, 0)
  rotate('Head', 0, -wave * 0.025 * energy, 0)
}

export default function DreamRun({ onReward = () => {} }) {
  const mountRef = useRef(null)
  const gameRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const [score, setScore] = useState(0)
  const [coins, setCoins] = useState(0)
  const [best, setBest] = useState(getBest)
  const [lane, setLane] = useState(1)
  const [selectedMember, setSelectedMember] = useState('carmen')

  const move = useCallback((direction) => {
    const game = gameRef.current
    if (!game?.running) return
    game.lane = THREE.MathUtils.clamp(game.lane + direction, 0, 2)
    setLane(game.lane)
  }, [])

  const perform = useCallback((type) => {
    const game = gameRef.current
    if (!game?.running) return
    if (type === 'jump') {
      game.jumpUntil = performance.now() + 650
    } else {
      game.slideUntil = performance.now() + 550
    }
  }, [])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x263b5d)
    scene.fog = new THREE.Fog(0x647b9c, 24, 95)

    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 150)
    camera.position.set(0, 7.2, 13.5)
    camera.lookAt(0, 1.2, -5)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    mount.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xc8dcff, 0x55445a, 2.1))
    const sun = new THREE.DirectionalLight(0xffdfc1, 3.1)
    sun.position.set(-8, 14, 8)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.camera.left = -15
    sun.shadow.camera.right = 15
    sun.shadow.camera.top = 15
    sun.shadow.camera.bottom = -15
    scene.add(sun)

    const fill = new THREE.PointLight(0x9ddfff, 28, 32)
    fill.position.set(5, 5, -8)
    scene.add(fill)

    // Floating island world
    const world = new THREE.Group()
    scene.add(world)

    const roadMat = material(0x303a52, 0.85)
    const road = new THREE.Mesh(new THREE.BoxGeometry(9, 0.5, 100), roadMat)
    road.position.set(0, -0.35, -38)
    road.receiveShadow = true
    world.add(road)

    const edgeMat = material(0xe7b8a0, 0.45, 0.2)
    for (const x of [-4.65, 4.65]) {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 100), edgeMat)
      edge.position.set(x, -0.12, -38)
      world.add(edge)
    }

    const laneMat = new THREE.MeshStandardMaterial({
      color: 0xe6d9d0, transparent: true, opacity: 0.32
    })
    for (const x of [-1.5, 1.5]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 100), laneMat)
      line.position.set(x, -0.08, -38)
      world.add(line)
    }

    // Distant sky sun
    const sunBall = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xffd5ae })
    )
    sunBall.position.set(13, 13, -55)
    world.add(sunBall)

    // Floating islands and crystal trees
    const scenery = []
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1
      const z = -i * 5 - 7
      const island = new THREE.Group()
      const rock = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.8 + (i % 3) * 0.45, 0),
        material(i % 2 ? 0x42536b : 0x3d5262)
      )
      rock.scale.set(1.5, 0.55, 1.15)
      rock.position.y = 0.2
      rock.castShadow = true
      island.add(rock)

      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 2.5, 5),
        material(0x31475c)
      )
      spike.position.y = -1.25
      island.add(spike)

      const tree = new THREE.Group()
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.15, 1.5, 7),
        material(0x806b68)
      )
      trunk.position.y = 0.9
      tree.add(trunk)
      const crown = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.72, 1),
        material(i % 3 ? 0x658e88 : 0x8a829c)
      )
      crown.position.y = 1.75
      tree.add(crown)
      island.add(tree)
      island.position.set(side * (7 + (i % 3) * 1.2), -0.4, z)
      world.add(island)
      scenery.push(island)
    }

    // Stars in the distance
    const starGeo = new THREE.BufferGeometry()
    const starPositions = []
    for (let i = 0; i < 240; i++) {
      starPositions.push((Math.random() - 0.5) * 100, 5 + Math.random() * 35, -Math.random() * 100)
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3))
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffe8d6, size: 0.12, transparent: true, opacity: 0.8 })
    )
    scene.add(stars)

    const player = new THREE.Group()
    player.position.set(0, 0, 5)
    player.userData.bones = {}
    player.userData.character = null
    scene.add(player)

    let modelCancelled = false
    const modelLoader = new GLTFLoader()
    modelLoader.load(
      '/models/dream-run/Superhero_Female_FullBody.gltf',
      (gltf) => {
        if (disposed || modelCancelled) {
          gltf.scene.traverse(item => {
            if (item.geometry) item.geometry.dispose()
          })
          return
        }

        const prepared = prepareMemberModel(gltf, selectedMember)
        player.add(prepared.character)
        player.userData.character = prepared.character
        player.userData.bones = prepared.bones
        player.userData.baseRotations = prepared.baseRotations
        player.userData.baseQuaternions = prepared.baseQuaternions
      },
      undefined,
      (error) => console.error('Dream Run character failed to load:', error)
    )

    const objects = []
    const clock = new THREE.Clock()
    let animationId
    let spawnTimer = 0
    let uiTimer = 0
    let disposed = false

    const resize = () => {
      const width = Math.max(1, mount.clientWidth)
      const height = Math.max(1, mount.clientHeight)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const makeObstacle = (type, objectLane, z) => {
      const mesh = type === 'barrier' ? makeBarrier() : type === 'gate' ? makeGate() : makeCrystal()
      mesh.position.set((objectLane - 1) * 3, type === 'crystal' ? 1.5 : 0, z)
      scene.add(mesh)
      objects.push({ mesh, type, lane: objectLane, collected: false })
    }

    const animate = () => {
      if (disposed) return
      animationId = requestAnimationFrame(animate)
      const dt = Math.min(clock.getDelta(), 0.04)
      const now = performance.now()
      const game = gameRef.current
      const speed = game?.running ? game.speed : 7

      // Move the scenery toward the camera for a sense of travel.
      scenery.forEach((item) => {
        item.position.z += dt * speed * 0.34
        if (item.position.z > 10) item.position.z -= 90
      })

      // Animate the imported humanoid through its real skeleton.
      const jumpingNow = !!game?.running && now < game.jumpUntil
      const slidingNow = !!game?.running && now < game.slideUntil
      animateMember(player.userData.bones, player.userData.baseRotations || {}, player.userData.baseQuaternions || {}, player.userData.character, now, !!game?.running && !jumpingNow && !slidingNow, slidingNow)
      if (player.userData.character) {
        player.userData.character.position.y = Math.sin(now * 0.004) * 0.025
      }

      if (game?.running) {
        game.elapsed += dt
        game.distance += dt * game.speed
        game.score = Math.floor(game.distance * 8)
        game.speed = Math.min(19, 8 + game.distance * 0.018)

        const targetX = (game.lane - 1) * 3
        player.position.x = THREE.MathUtils.damp(player.position.x, targetX, 11, dt)

        const jumping = now < game.jumpUntil
        const sliding = now < game.slideUntil
        player.position.y = jumping ? 1.15 : 0
        player.rotation.z = THREE.MathUtils.damp(player.rotation.z, (targetX - player.position.x) * -0.08, 8, dt)

        spawnTimer -= dt
        if (spawnTimer <= 0) {
          const obstacleLane = Math.floor(Math.random() * 3)
          const type = Math.random() < 0.55 ? 'barrier' : 'gate'
          makeObstacle(type, obstacleLane, -55)
          if (Math.random() < 0.82) {
            const crystalLane = (obstacleLane + 1 + Math.floor(Math.random() * 2)) % 3
            makeObstacle('crystal', crystalLane, -58)
          }
          spawnTimer = 1.2 + Math.random() * 0.55
        }

        for (const object of objects) {
          object.mesh.position.z += dt * game.speed
          if (object.type === 'crystal') {
            object.mesh.rotation.y += dt * 2.2
            object.mesh.position.y = 1.45 + Math.sin(now * 0.004 + object.mesh.position.z) * 0.18
          }

          if (!object.collected && object.mesh.position.z > 3.8 && object.mesh.position.z < 6.4 && object.lane === game.lane) {
            object.collected = true
            if (object.type === 'crystal') {
              game.coins++
              game.score += 100
              object.mesh.visible = false
            } else {
              const safe = object.type === 'barrier' ? jumping : sliding
              if (!safe) {
                game.running = false
                game.hit = true
              }
            }
          }
        }

        for (let i = objects.length - 1; i >= 0; i--) {
          if (objects[i].mesh.position.z > 13 || !objects[i].mesh.visible) {
            scene.remove(objects[i].mesh)
            objects.splice(i, 1)
          }
        }

        if (game.hit || game.elapsed >= 60) {
          game.running = false
          const finalScore = game.score
          const nextBest = Math.max(best, finalScore)
          setBest(nextBest)
          try { localStorage.setItem(STORE, JSON.stringify({ best: nextBest })) } catch {}
          setScore(finalScore)
          setCoins(game.coins)
          setPlaying(false)
          setFinished(true)
          onReward(Math.min(40, Math.floor(finalScore / 100)))
        }

        uiTimer += dt
        if (uiTimer > 0.12) {
          setScore(game.score)
          setCoins(game.coins)
          setLane(game.lane)
          uiTimer = 0
        }
      } else {
        player.position.x = THREE.MathUtils.damp(player.position.x, 0, 3, dt)
        player.position.y = Math.sin(now * 0.0015) * 0.05
        player.rotation.y = Math.sin(now * 0.0007) * 0.08
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, player.position.x * 0.18, 2, dt)
      camera.lookAt(player.position.x * 0.12, 1.2, -5)
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      disposed = true
      modelCancelled = true
      cancelAnimationFrame(animationId)
      observer.disconnect()
      scene.traverse((item) => {
        if (item.geometry) item.geometry.dispose()
        if (item.material) {
          if (Array.isArray(item.material)) item.material.forEach(m => m.dispose())
          else item.material.dispose()
        }
      })
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [best, onReward, selectedMember])

  const start = () => {
    gameRef.current = {
      running: true, lane: 1, elapsed: 0, distance: 0,
      score: 0, coins: 0, speed: 8, jumpUntil: 0,
      slideUntil: 0, hit: false
    }
    setScore(0)
    setCoins(0)
    setLane(1)
    setFinished(false)
    setPlaying(true)
  }

  useEffect(() => {
    const key = (e) => {
      if (!gameRef.current?.running) return
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault()
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') move(-1)
      if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') move(1)
      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w' || e.key === ' ') perform('jump')
      if (e.key === 'ArrowDown' || e.key.toLowerCase() === 's') perform('slide')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [move, perform])

  const touchStart = useRef(null)
  const onTouchStart = (e) => {
    const p = e.touches[0]
    touchStart.current = { x: p.clientX, y: p.clientY }
  }
  const onTouchEnd = (e) => {
    if (!touchStart.current) return
    const p = e.changedTouches[0]
    const dx = p.clientX - touchStart.current.x
    const dy = p.clientY - touchStart.current.y
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 24) move(dx > 0 ? 1 : -1)
    else if (Math.abs(dy) > 24) perform(dy < 0 ? 'jump' : 'slide')
    touchStart.current = null
  }

  return (
    <section className="dream-run-game">
      <div className="dream-run-topbar">
        <div><span>PERSONAL ARCADE / 03</span><h2>DREAM RUN</h2></div>
        <div className="dream-run-best"><small>PERSONAL BEST</small><strong>{best.toLocaleString()}</strong></div>
      </div>

      <div className="dream-run-hud">
        <div><small>SCORE</small><strong>{score.toLocaleString()}</strong></div>
        <div><small>CRYSTALS</small><strong>✦ {coins}</strong></div>
        <div><small>LANE</small><strong>{lane + 1} / 3</strong></div>
      </div>

      <div
        className="dream-run-screen dream-run-3d-screen"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="dream-run-three-mount" ref={mountRef} />
        {!playing && (
          <div className="dream-run-overlay">
            <span className="dream-run-kicker">A JOURNEY ABOVE THE CLOUDS</span>
            <h3>{finished ? 'ONE MORE RUN?' : 'READY TO RUN?'}</h3>
            <p>{finished
              ? `You collected ${coins} crystals and scored ${score.toLocaleString()}.`
              : 'Choose your runner, then race through the floating world.'}</p>

            {!finished && (
              <div className="dream-run-member-picker">
                <div className="dream-run-picker-heading">
                  <span>CHOOSE YOUR RUNNER</span>
                  <small>{MEMBERS.find(m => m.id === selectedMember)?.name}</small>
                </div>
                <div className="dream-run-member-grid">
                  {MEMBERS.map(member => (
                    <button
                      type="button"
                      key={member.id}
                      className={`dream-run-member-option ${selectedMember === member.id ? 'selected' : ''}`}
                      onClick={() => setSelectedMember(member.id)}
                    >
                      <img src={member.photo} alt={member.name} />
                      <span>{member.name}</span>
                      {selectedMember === member.id && <i>✓</i>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button onClick={start}>{finished ? 'RUN AGAIN' : 'START RUN'} <span>↗</span></button>
          </div>
        )}
      </div>

      <div className="dream-run-controls">
        <button onClick={() => move(-1)} aria-label="Move left">←</button>
        <button onClick={() => perform('slide')} aria-label="Slide">SLIDE</button>
        <button className="dream-run-jump" onClick={() => perform('jump')} aria-label="Jump">JUMP</button>
        <button onClick={() => move(1)} aria-label="Move right">→</button>
      </div>
      <p className="dream-run-hint">SWIPE TO MOVE · UP TO JUMP · DOWN TO SLIDE</p>
    </section>
  )
}
