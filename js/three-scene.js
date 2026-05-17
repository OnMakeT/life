import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// ===== 场景管理器 =====
export class DivinationScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.coins = [];          // 所有铜币对象 {mesh, data}
    this.shellGroup = null;   // 龟甲组
    this.selectedCoins = [];  // 已选铜币
    this.coinModels = [];     // 加载的GLB模型缓存
    this.animations = [];     // 活跃动画列表
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredCoin = null;
    this.isShellHovered = false;
    this.onCoinClick = null;
    this.onShellClick = null;
    this.canClickCoins = true;
    this.canClickShell = false;

    this._init();
  }

  _init() {
    // 渲染器
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // 场景
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#f5f0e8');
    this.scene.fog = new THREE.Fog('#f5f0e8', 8, 30);

    // 相机
    const aspect = this.canvas.clientWidth / this.canvas.clientHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.5, 50);
    this.camera.position.set(0, 8, 10);
    this.camera.lookAt(0, 0, 0);

    // 灯光
    this._setupLights();

    // 桌面/地面
    this._addTableSurface();

    // 龟甲占位
    this._addShellPlaceholder();

    // 事件
    this._bindEvents();

    // 渲染循环
    this._animate();
  }

  _setupLights() {
    // 环境光 - 模拟水墨画的柔和光线
    const ambient = new THREE.AmbientLight('#f5f0e8', 0.8);
    this.scene.add(ambient);

    // 主方向光 - 模拟侧光
    const key = new THREE.DirectionalLight('#ffffff', 3);
    key.position.set(8, 12, 4);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 50;
    key.shadow.camera.left = -15;
    key.shadow.camera.right = 15;
    key.shadow.camera.top = 15;
    key.shadow.camera.bottom = -15;
    key.shadow.bias = -0.0001;
    this.scene.add(key);

    // 补光
    const fill = new THREE.DirectionalLight('#e8e0d0', 1);
    fill.position.set(-4, 3, -2);
    this.scene.add(fill);

    // 底部补光减少阴影
    const rim = new THREE.DirectionalLight('#ffffff', 0.5);
    rim.position.set(0, -1, 0);
    this.scene.add(rim);
  }

  _addTableSurface() {
    // 木质底座
    const geometry = new THREE.CylinderGeometry(5, 5.2, 0.2, 64);
    const material = new THREE.MeshStandardMaterial({
      color: '#3a3028',
      roughness: 0.7,
      metalness: 0.05,
    });
    const table = new THREE.Mesh(geometry, material);
    table.position.y = -0.2;
    table.receiveShadow = true;
    table.castShadow = true;
    this.scene.add(table);

    // 桌面纹理(绒布)
    const clothGeo = new THREE.CylinderGeometry(4.9, 4.9, 0.05, 64);
    const clothMat = new THREE.MeshStandardMaterial({
      color: '#2c2420',
      roughness: 0.9,
      metalness: 0,
    });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.y = -0.07;
    cloth.receiveShadow = true;
    this.scene.add(cloth);
  }

  _addShellPlaceholder() {
    // 龟甲占位 - 六边形穹顶形状
    this.shellGroup = new THREE.Group();

    // 主体 - 穹顶
    const domeGeo = new THREE.SphereGeometry(0.9, 6, 8, 0, Math.PI * 2, 0, Math.PI / 2.5);
    const domeMat = new THREE.MeshStandardMaterial({
      color: '#3a3530',
      roughness: 0.35,
      metalness: 0.15,
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 0.3;
    dome.castShadow = true;
    dome.receiveShadow = true;
    dome.name = 'shell-dome';
    this.shellGroup.add(dome);

    // 龟甲底部多边形环
    const ringGeo = new THREE.TorusGeometry(1.0, 0.08, 8, 6);
    const ringMat = new THREE.MeshStandardMaterial({
      color: '#2a2520',
      roughness: 0.3,
      metalness: 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.05;
    ring.castShadow = true;
    ring.receiveShadow = true;
    this.shellGroup.add(ring);

    // 龟甲纹理线
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const lineGeo = new THREE.BoxGeometry(0.03, 0.02, 1.7);
      const lineMat = new THREE.MeshStandardMaterial({ color: '#1a1510', roughness: 0.5 });
      const line = new THREE.Mesh(lineGeo, lineMat);
      line.position.y = 0.25;
      line.rotation.y = angle;
      line.position.x = Math.cos(angle) * 0.5;
      line.position.z = Math.sin(angle) * 0.5;
      this.shellGroup.add(line);
    }

    this.shellGroup.position.set(0, 0.05, 0);
    this.scene.add(this.shellGroup);
  }

  async loadModels() {
    const loader = new GLTFLoader();
    const modelPaths = ['img/hwz.glb', 'img/tky.glb'];

    for (const path of modelPaths) {
      try {
        const gltf = await loader.loadAsync(path);
        this.coinModels.push(gltf.scene);
      } catch (e) {
        console.warn(`模型加载失败: ${path}`, e);
        // 创建备用几何体
        const fallback = this._createFallbackCoin();
        this.coinModels.push(fallback);
      }
    }

    // 如果没有模型加载成功，至少创建备用模型
    if (this.coinModels.length === 0) {
      this.coinModels.push(this._createFallbackCoin());
      this.coinModels.push(this._createFallbackCoin());
    }
  }

  _createFallbackCoin() {
    // 备用铜币几何体（圆饼形 + 方孔）
    const group = new THREE.Group();

    // 外圆
    const outerGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.06, 32);
    const outerMat = new THREE.MeshStandardMaterial({
      color: '#b8973c',
      roughness: 0.3,
      metalness: 0.8,
    });
    const outer = new THREE.Mesh(outerGeo, outerMat);
    outer.castShadow = true;
    group.add(outer);

    // 方孔
    const holeGeo = new THREE.BoxGeometry(0.15, 0.08, 0.15);
    const holeMat = new THREE.MeshStandardMaterial({
      color: '#1a1510',
      roughness: 0.9,
      metalness: 0,
    });
    const hole = new THREE.Mesh(holeGeo, holeMat);
    group.add(hole);

    // 边缘装饰环
    const rimGeo = new THREE.TorusGeometry(0.38, 0.02, 8, 32);
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#d4a843',
      roughness: 0.2,
      metalness: 0.9,
    });
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.03;
    group.add(rim);

    const rim2 = new THREE.Mesh(rimGeo.clone(), rimMat);
    rim2.rotation.x = Math.PI / 2;
    rim2.position.y = -0.03;
    group.add(rim2);

    return group;
  }

  spawnCoins() {
    // 清除旧铜币
    this.coins.forEach(c => {
      this.scene.remove(c.mesh);
    });
    this.coins = [];
    this.selectedCoins = [];

    const topCount = 5;    // 大五帝钱
    const bottomCount = 5; // 小五帝钱

    // 上方弧形排列（大五帝钱）
    const topRadius = 3.5;
    const topArcStart = Math.PI * 0.15;
    const topArcEnd = Math.PI * 0.85;
    for (let i = 0; i < topCount; i++) {
      const t = topCount === 1 ? 0.5 : i / (topCount - 1);
      const angle = topArcStart + t * (topArcEnd - topArcStart);
      const x = Math.cos(angle) * topRadius;
      const z = -Math.sin(angle) * topRadius - 1.5;
      this._spawnCoin(i, '大五帝钱', x, z, 0);
    }

    // 下方弧形排列（小五帝钱）
    const bottomRadius = 3.5;
    const bottomArcStart = Math.PI * 1.15;
    const bottomArcEnd = Math.PI * 1.85;
    for (let i = 0; i < bottomCount; i++) {
      const t = bottomCount === 1 ? 0.5 : i / (bottomCount - 1);
      const angle = bottomArcStart + t * (bottomArcEnd - bottomArcStart);
      const x = Math.cos(angle) * bottomRadius;
      const z = -Math.sin(angle) * bottomRadius + 1.5;
      this._spawnCoin(topCount + i, '小五帝钱', x, z, 1);
    }

    this.canClickCoins = true;
    this.canClickShell = false;
  }

  _spawnCoin(index, label, x, z, modelIdx) {
    const modelCache = this.coinModels[modelIdx % this.coinModels.length];
    const mesh = modelCache.clone(true);

    // 确保所有子网格投射阴影
    mesh.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    mesh.position.set(x, 0.06, z);
    // 初始平放
    mesh.rotation.set(-Math.PI / 2, 0, 0);
    // 随机Y旋转
    mesh.rotation.y = Math.random() * Math.PI * 2;

    mesh.scale.set(0.8, 0.8, 0.8);

    this.scene.add(mesh);

    const coinData = {
      index,
      label,
      mesh,
      initialPosition: new THREE.Vector3(x, 0.06, z),
      isSelected: false,
      isVisible: true,
      isHovered: false,
      hoverRotationSpeed: 0,
    };

    this.coins.push(coinData);
  }

  _bindEvents() {
    this.canvas.addEventListener('mousemove', (e) => this._onMouseMove(e));
    this.canvas.addEventListener('click', (e) => this._onClick(e));
    window.addEventListener('resize', () => this._onResize());
  }

  _onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    // 检测铜币hover
    const visibleCoins = this.coins.filter(c => c.isVisible && !c.isSelected);
    const coinMeshes = visibleCoins.map(c => c.mesh);
    const intersects = this.raycaster.intersectObjects(coinMeshes, true);

    // 重置之前的hover
    if (this.hoveredCoin && (!intersects.length || !this._findCoinByIntersect(intersects[0], visibleCoins, this.hoveredCoin))) {
      this._setCoinHover(this.hoveredCoin, false);
      this.hoveredCoin = null;
      this.canvas.style.cursor = 'default';
    }

    if (intersects.length > 0 && this.canClickCoins) {
      const hitCoin = this._findCoinByIntersect(intersects[0], visibleCoins);
      if (hitCoin && hitCoin !== this.hoveredCoin) {
        if (this.hoveredCoin) this._setCoinHover(this.hoveredCoin, false);
        this.hoveredCoin = hitCoin;
        this._setCoinHover(hitCoin, true);
        this.canvas.style.cursor = 'pointer';
      }
    }

    // 检测龟甲hover
    if (this.canClickShell) {
      const shellIntersects = this.raycaster.intersectObjects(this.shellGroup.children, true);
      const wasHovered = this.isShellHovered;
      this.isShellHovered = shellIntersects.length > 0;
      if (this.isShellHovered !== wasHovered) {
        this._setShellHover(this.isShellHovered);
        this.canvas.style.cursor = this.isShellHovered ? 'pointer' : 'default';
      }
    }
  }

  _findCoinByIntersect(intersect, coinList, excludeCoin) {
    for (const coin of coinList) {
      if (coin === excludeCoin) continue;
      let parent = intersect.object;
      while (parent) {
        if (parent === coin.mesh) return coin;
        parent = parent.parent;
      }
    }
    return null;
  }

  _setCoinHover(coin, isHovered) {
    coin.isHovered = isHovered;
    if (isHovered) {
      // 竖起动画：从平放旋转到竖直
      this._addAnimation({
        target: coin,
        prop: 'hoverRise',
        from: coin.mesh.rotation.x,
        to: 0, // 竖直
        duration: 0.4,
        easing: 'easeOutCubic',
        onUpdate: (t, v) => {
          coin.mesh.rotation.x = v;
          // 微微升起
          coin.mesh.position.y = coin.initialPosition.y + t * 0.5;
        },
      });
      coin.hoverRotationSpeed = 0;
    } else {
      this._addAnimation({
        target: coin,
        prop: 'hoverRise',
        from: coin.mesh.rotation.x,
        to: -Math.PI / 2, // 恢复平放
        duration: 0.4,
        easing: 'easeOutCubic',
        onUpdate: (t, v) => {
          coin.mesh.rotation.x = v;
          coin.mesh.position.y = coin.initialPosition.y + (1 - t) * 0.5;
        },
      });
    }
  }

  _setShellHover(isHovered) {
    if (isHovered) {
      this._addAnimation({
        target: this.shellGroup,
        prop: 'shellHover',
        from: this.shellGroup.scale.x,
        to: 1.08,
        duration: 0.3,
        easing: 'easeOutCubic',
        onUpdate: (t, v) => this.shellGroup.scale.setScalar(v),
      });
    } else {
      this._addAnimation({
        target: this.shellGroup,
        prop: 'shellHover',
        from: this.shellGroup.scale.x,
        to: 1.0,
        duration: 0.3,
        easing: 'easeOutCubic',
        onUpdate: (t, v) => this.shellGroup.scale.setScalar(v),
      });
    }
  }

  _onClick(e) {
    if (!this.raycaster) return;

    // 检查铜币点击
    if (this.canClickCoins) {
      const visibleCoins = this.coins.filter(c => c.isVisible && !c.isSelected);
      const coinMeshes = visibleCoins.map(c => c.mesh);
      const intersects = this.raycaster.intersectObjects(coinMeshes, true);
      if (intersects.length > 0) {
        const hitCoin = this._findCoinByIntersect(intersects[0], visibleCoins);
        if (hitCoin && this.onCoinClick) {
          this.onCoinClick(hitCoin);
        }
        return;
      }
    }

    // 检查龟甲点击
    if (this.canClickShell) {
      const shellIntersects = this.raycaster.intersectObjects(this.shellGroup.children, true);
      if (shellIntersects.length > 0 && this.onShellClick) {
        this.onShellClick();
      }
    }
  }

  // 铜币移入龟甲
  animateCoinToShell(coin) {
    coin.isSelected = true;
    const target = new THREE.Vector3(0, 0.3, 0);

    this._addAnimation({
      target: coin,
      prop: 'toShell_pos',
      from: coin.mesh.position.clone(),
      to: target,
      duration: 0.8,
      easing: 'easeInOutCubic',
      onUpdate: (t, v) => { coin.mesh.position.copy(v); },
    });

    this._addAnimation({
      target: coin,
      prop: 'toShell_scale',
      from: coin.mesh.scale.x,
      to: 0.5,
      duration: 0.8,
      easing: 'easeInOutCubic',
      onUpdate: (t, v) => { coin.mesh.scale.setScalar(v); },
    });

    this._addAnimation({
      target: coin,
      prop: 'toShell_rot',
      from: coin.mesh.rotation.y,
      to: coin.mesh.rotation.y + Math.PI * 2,
      duration: 0.8,
      easing: 'easeInOutCubic',
      onUpdate: (t, v) => { coin.mesh.rotation.y = v; },
    });

    this.selectedCoins.push(coin);
  }

  // 隐藏未选铜币
  hideUnselectedCoins() {
    const anims = this.coins.filter(c => !c.isSelected && c.isVisible);
    anims.forEach((coin, i) => {
      this._addAnimation({
        target: coin,
        prop: 'fadeOut',
        from: 1,
        to: 0,
        duration: 0.6,
        delay: i * 0.08,
        easing: 'easeInCubic',
        onUpdate: (t, v) => {
          coin.mesh.scale.setScalar(v);
          if (t > 0.9) {
            coin.mesh.visible = false;
            coin.isVisible = false;
          }
        },
      });
    });
  }

  // 龟甲摇晃
  shakeShell(duration = 2.0) {
    return new Promise(resolve => {
      const startTime = performance.now();
      const originalRot = this.shellGroup.rotation.clone();
      const originalPos = this.shellGroup.position.clone();
      let shakeIntensity = 0.15;

      const shakeAnim = {
        target: this.shellGroup,
        prop: 'shake',
        startTime,
        duration,
        update: (t) => {
          // 衰减摇晃
          const decay = 1 - t;
          const intensity = shakeIntensity * decay;
          const freq = 20 + t * 30; // 频率渐增
          this.shellGroup.rotation.z = originalRot.z + Math.sin(t * freq) * intensity;
          this.shellGroup.rotation.x = originalRot.x + Math.cos(t * freq * 0.7) * intensity * 0.5;
          this.shellGroup.position.y = originalPos.y + Math.abs(Math.sin(t * freq)) * intensity * 0.3;
        },
        onComplete: () => {
          this.shellGroup.rotation.copy(originalRot);
          this.shellGroup.position.copy(originalPos);
          resolve();
        },
      };
      this.animations.push(shakeAnim);
    });
  }

  // 铜币回到龟甲内（用于下一次摇卦）
  returnCoinsToShell() {
    this.selectedCoins.forEach((coin, i) => {
      const angle = (i / 3) * Math.PI * 2 + Math.random() * 0.3;
      const r = 0.3 + Math.random() * 0.2;
      this._addAnimation({
        target: coin,
        prop: 'return_pos',
        from: coin.mesh.position.clone(),
        to: new THREE.Vector3(Math.cos(angle) * r, 0.25, Math.sin(angle) * r),
        duration: 0.5,
        delay: i * 0.1,
        easing: 'easeInOutCubic',
        onUpdate: (t, v) => { coin.mesh.position.copy(v); },
      });
      this._addAnimation({
        target: coin,
        prop: 'return_rot',
        from: coin.mesh.rotation.x,
        to: -Math.PI / 2,
        duration: 0.5,
        delay: i * 0.1,
        easing: 'easeInOutCubic',
        onUpdate: (t, v) => { coin.mesh.rotation.x = v; },
      });
      this._addAnimation({
        target: coin,
        prop: 'return_scale',
        from: coin.mesh.scale.x,
        to: 0.4,
        duration: 0.5,
        delay: i * 0.1,
        easing: 'easeInOutCubic',
        onUpdate: (t, v) => { coin.mesh.scale.setScalar(v); },
      });
    });
  }

  // 显示投掷结果动画：铜币从龟甲中弹出
  async showThrowResult(results) {
    // results: [{isHead: bool}, ...] 3个
    for (let i = 0; i < 3; i++) {
      const coin = this.selectedCoins[i];
      if (!coin) continue;

      const angle = (i / 3) * Math.PI * 2;
      const targetX = Math.cos(angle) * 1.5;
      const targetZ = Math.sin(angle) * 1.5;
      const targetRotX = results[i].isHead ? 0 : Math.PI; // 正面朝上或反面朝上

      this._addAnimation({
        target: coin,
        prop: 'result_pos',
        from: coin.mesh.position.clone(),
        to: new THREE.Vector3(targetX, 0.5, targetZ),
        duration: 0.6,
        delay: i * 0.15,
        easing: 'easeOutBack',
        onUpdate: (t, v) => { coin.mesh.position.copy(v); },
      });

      this._addAnimation({
        target: coin,
        prop: 'result_rot',
        from: coin.mesh.rotation.x,
        to: -Math.PI / 2 + targetRotX,
        duration: 0.6,
        delay: i * 0.15,
        easing: 'easeOutBack',
        onUpdate: (t, v) => { coin.mesh.rotation.x = v; },
      });
    }
  }

  // 重置场景（新一轮取币）
  resetForNewRound() {
    this.coins.forEach(c => {
      this.scene.remove(c.mesh);
    });
    this.coins = [];
    this.selectedCoins = [];
    this.animations = [];
    this.canClickCoins = true;
    this.canClickShell = false;
    this.spawnCoins();
  }

  // 清理选中铜币
  clearSelectedCoins() {
    this.selectedCoins.forEach(c => {
      // 铜币回到原始位置
      this._addAnimation({
        target: c,
        prop: 'return_pos',
        from: c.mesh.position.clone(),
        to: c.initialPosition,
        duration: 0.5,
        easing: 'easeOutCubic',
        onUpdate: (t, v) => { c.mesh.position.copy(v); },
      });
      this._addAnimation({
        target: c,
        prop: 'return_scale',
        from: c.mesh.scale.x,
        to: 0.8,
        duration: 0.5,
        easing: 'easeOutCubic',
        onUpdate: (t, v) => { c.mesh.scale.setScalar(v); },
      });
      c.isSelected = false;
    });
    this.selectedCoins = [];
  }

  _addAnimation({ target, prop, startTime, from, to, duration, delay = 0, easing = 'easeOutCubic', onUpdate, onComplete, update }) {
    // 移除同一target+prop的旧动画
    this.animations = this.animations.filter(a => !(a.target === target && a.prop === prop));

    this.animations.push({
      target, prop,
      startTime: performance.now() + delay * 1000,
      from, to, duration: duration * 1000,
      easing, onUpdate, onComplete, update,
    });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const now = performance.now();

    // 更新动画
    for (let i = this.animations.length - 1; i >= 0; i--) {
      const anim = this.animations[i];
      if (now < anim.startTime) continue;

      const elapsed = now - anim.startTime;
      let t = Math.min(elapsed / anim.duration, 1);
      t = this._applyEasing(t, anim.easing);

      if (anim.update) {
        anim.update(t);
      } else if (anim.onUpdate) {
        if (anim.from && anim.to) {
          const val = this._lerpValue(anim.from, anim.to, t);
          anim.onUpdate(t, val);
        }
      }

      if (elapsed >= anim.duration) {
        if (anim.onComplete) anim.onComplete();
        this.animations.splice(i, 1);
      }
    }

    // 铜币hover持续旋转
    for (const coin of this.coins) {
      if (coin.isHovered && !coin.isSelected) {
        coin.mesh.rotation.y += 0.02;
      }
    }

    // 龟甲hover持续缓慢旋转
    if (this.isShellHovered && this.canClickShell) {
      this.shellGroup.rotation.y += 0.008;
    }

    this.renderer.render(this.scene, this.camera);
  }

  _lerpValue(from, to, t) {
    if (from instanceof THREE.Vector3) {
      return new THREE.Vector3().lerpVectors(from, to, t);
    }
    return from + (to - from) * t;
  }

  _applyEasing(t, name) {
    switch (name) {
      case 'easeOutCubic': return 1 - Math.pow(1 - t, 3);
      case 'easeInCubic': return t * t * t;
      case 'easeInOutCubic': return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      case 'easeOutBack': {
        const c1 = 1.70158; const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
      }
      default: return t;
    }
  }

  _onResize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }
  }
}
