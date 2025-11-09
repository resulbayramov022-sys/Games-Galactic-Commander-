const game = {
    canvas: null,
    ctx: null,
    particleCanvas: null,
    particleCtx: null,
    player: null,
    enemies: [],
    bullets: [],
    powerups: [],
    particles: [],
    stars: [],
    meteors: [],
    bosses: [],
    gameState: 'menu',
    gameMode: 'campaign',
    currentLevel: 1,
    currentWave: 1,
    unlockedLevels: [1],
    score: 0,
    highScore: 0,
    coins: 1000,
    health: 100,
    maxHealth: 100,
    shield: 0,
    maxShield: 100,
    energy: 100,
    maxEnergy: 100,
    combo: 1,
    maxCombo: 10,
    enemiesKilled: 0,
    totalKills: 0,
    shotsFired: 0,
    shotsHit: 0,
    levelTarget: 10,
    waveEnemies: 0,
    currentShip: 0,
    ownedShips: [0],
    currentTheme: 0,
    soundOn: true,
    musicOn: true,
    difficulty: 'normal',
    language: 'tr',
    themeMode: 'dark',
    activePowerups: {},
    missions: [],
    completedMissions: [],
    keys: {},
    touchControls: {},
    mouseX: 0,
    mouseY: 0,
    lastTime: 0,
    deltaTime: 0,
    gameTime: 0,
    waveStartTime: 0,
    animationFrame: null,
    shakeAmount: 0,
    
    ships: [
        { name: 'Scout', icon: '🚀', price: 0, speed: 6, damage: 10, health: 100, fireRate: 300, special: 'speed_boost' },
        { name: 'Fighter', icon: '✈️', price: 500, speed: 7, damage: 15, health: 120, fireRate: 250, special: 'rapid_fire' },
        { name: 'Bomber', icon: '🛩️', price: 1000, speed: 4, damage: 30, health: 150, fireRate: 400, special: 'missile' },
        { name: 'Interceptor', icon: '🛸', price: 1500, speed: 9, damage: 12, health: 100, fireRate: 200, special: 'dash' },
        { name: 'Cruiser', icon: '🚁', price: 2500, speed: 5, damage: 20, health: 180, fireRate: 300, special: 'shield' },
        { name: 'Destroyer', icon: '🛰️', price: 4000, speed: 6, damage: 35, health: 200, fireRate: 350, special: 'laser' },
        { name: 'Battleship', icon: '🚂', price: 6000, speed: 4, damage: 45, health: 250, fireRate: 400, special: 'spread' },
        { name: 'Carrier', icon: '🚢', price: 8000, speed: 3, damage: 40, health: 300, fireRate: 450, special: 'drones' },
        { name: 'Dreadnought', icon: '🚤', price: 10000, speed: 5, damage: 55, health: 350, fireRate: 500, special: 'nuke' },
        { name: 'Titan', icon: '🛳️', price: 15000, speed: 6, damage: 70, health: 400, fireRate: 400, special: 'ultimate' }
    ],
    
    leaderboard: [],

    init() {
        console.log('🚀 Initializing Galactic Commander...');
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.particleCanvas = document.getElementById('particleCanvas');
        this.particleCtx = this.particleCanvas.getContext('2d');
        this.resizeCanvas();
        this.loadGame();
        this.setupEventListeners();
        this.initParticles();
        this.animateParticles();
        this.showPreloader();
        this.checkOnlineStatus();
        this.initMissions();
        console.log('✅ Game initialized successfully!');
    },

    showPreloader() {
        const preloader = document.getElementById('preloader');
        const fill = document.getElementById('loadingFill');
        const percent = document.getElementById('loadingPercent');
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 15;
            if (progress >= 100) {
                progress = 100;
                clearInterval(interval);
                setTimeout(() => preloader.classList.add('hidden'), 500);
            }
            fill.style.width = progress + '%';
            percent.textContent = Math.floor(progress) + '%';
        }, 100);
    },

    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (e.key === ' ' && this.gameState === 'playing') {
                e.preventDefault();
                this.shoot();
            }
            if (e.key === 'Escape' && this.gameState === 'playing') {
                this.togglePause();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            this.updateCustomCursor(e.clientX, e.clientY);
        });
        
        document.addEventListener('mousedown', () => {
            document.getElementById('customCursor').classList.add('clicking');
        });
        
        document.addEventListener('mouseup', () => {
            document.getElementById('customCursor').classList.remove('clicking');
        });
        
        window.addEventListener('resize', () => this.resizeCanvas());
        window.addEventListener('scroll', () => {
            this.updateScrollProgress();
            this.updateNavbar();
            this.updateScrollTop();
        });
        
        window.addEventListener('online', () => this.handleOnline());
        window.addEventListener('offline', () => this.handleOffline());
        this.setupTouchControls();
    },

    updateCustomCursor(x, y) {
        const cursor = document.getElementById('customCursor');
        cursor.style.left = x + 'px';
        cursor.style.top = y + 'px';
    },

    resizeCanvas() {
        const maxWidth = Math.min(window.innerWidth - 40, 900);
        const maxHeight = Math.min(window.innerHeight - 140, 700);
        this.canvas.width = maxWidth;
        this.canvas.height = maxHeight;
        this.particleCanvas.width = window.innerWidth;
        this.particleCanvas.height = window.innerHeight;
    },

    initParticles() {
        this.stars = [];
        for (let i = 0; i < 150; i++) {
            this.stars.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                radius: Math.random() * 2,
                speed: Math.random() * 0.5 + 0.2,
                opacity: Math.random()
            });
        }
    },

    animateParticles() {
        this.particleCtx.clearRect(0, 0, this.particleCanvas.width, this.particleCanvas.height);
        this.stars.forEach(star => {
            star.y += star.speed;
            if (star.y > this.particleCanvas.height) {
                star.y = 0;
                star.x = Math.random() * this.particleCanvas.width;
            }
            this.particleCtx.beginPath();
            this.particleCtx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            this.particleCtx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
            this.particleCtx.fill();
            star.opacity += (Math.random() - 0.5) * 0.02;
            star.opacity = Math.max(0.2, Math.min(1, star.opacity));
        });
        requestAnimationFrame(() => this.animateParticles());
    },

    updateScrollProgress() {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        document.getElementById('scrollProgress').style.width = scrolled + '%';
    },

    updateNavbar() {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    },

    updateScrollTop() {
        const btn = document.getElementById('scrollTop');
        if (window.scrollY > 300) {
            btn.classList.add('show');
        } else {
            btn.classList.remove('show');
        }
    },

    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    checkOnlineStatus() {
        if (!navigator.onLine) {
            this.handleOffline();
        }
    },

    handleOnline() {
        document.getElementById('offlineIndicator').classList.remove('show');
        this.showToast('Bağlantı yeniden kuruldu!', 'success');
    },

    handleOffline() {
        document.getElementById('offlineIndicator').classList.add('show');
        this.showToast('İnternet bağlantısı kesildi!', 'error');
    },

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'toast-out 0.3s ease-out forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    toggleThemeMode() {
        this.themeMode = this.themeMode === 'dark' ? 'light' : 'dark';
        document.body.classList.toggle('light-mode');
        const btn = document.getElementById('themeToggle');
        btn.textContent = this.themeMode === 'dark' ? '🌙' : '☀️';
        this.saveGame();
        this.showToast(this.themeMode === 'dark' ? 'Karanlık Mod' : 'Aydınlık Mod', 'info');
    },

    toggleSound() {
        this.soundOn = !this.soundOn;
        const btn = document.getElementById('soundToggle');
        btn.textContent = this.soundOn ? '🔊' : '🔇';
        this.saveGame();
        this.showToast(this.soundOn ? 'Ses Açık' : 'Ses Kapalı', 'info');
    },

    toggleMobileMenu() {
        const hamburger = document.getElementById('hamburger');
        const menu = document.getElementById('navbarMenu');
        hamburger.classList.toggle('active');
        menu.classList.toggle('active');
    },

    setupTouchControls() {
        const joystick = document.getElementById('joystick');
        const fireBtn = document.getElementById('fireBtn');
        const specialBtn = document.getElementById('specialBtn');
        
        if (!joystick) return;
        
        let joystickActive = false;
        let joystickStartX = 0;
        let joystickStartY = 0;
        
        joystick.addEventListener('touchstart', (e) => {
            e.preventDefault();
            joystickActive = true;
            const rect = joystick.getBoundingClientRect();
            joystickStartX = rect.left + rect.width / 2;
            joystickStartY = rect.top + rect.height / 2;
        });
        
        joystick.addEventListener('touchmove', (e) => {
            if (!joystickActive) return;
            e.preventDefault();
            const touch = e.touches[0];
            const deltaX = touch.clientX - joystickStartX;
            const deltaY = touch.clientY - joystickStartY;
            const distance = Math.min(50, Math.sqrt(deltaX * deltaX + deltaY * deltaY));
            const angle = Math.atan2(deltaY, deltaX);
            const knob = joystick.querySelector('.joystick-knob');
            knob.style.left = `calc(50% + ${Math.cos(angle) * distance}px)`;
            knob.style.top = `calc(50% + ${Math.sin(angle) * distance}px)`;
            this.touchControls.angle = angle;
            this.touchControls.distance = distance / 50;
        });
        
        joystick.addEventListener('touchend', () => {
            joystickActive = false;
            const knob = joystick.querySelector('.joystick-knob');
            knob.style.left = '50%';
            knob.style.top = '50%';
            this.touchControls = {};
        });
        
        fireBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.touchControls.shoot = true;
        });
        
        fireBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.touchControls.shoot = false;
        });
        
        specialBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.useSpecialAbility();
        });
    },

    initMissions() {
        this.missions = [
            { id: 1, title: 'İlk Kan', desc: '10 düşman yok et', target: 10, progress: 0, reward: 500, completed: false },
            { id: 2, title: 'Keskin Nişancı', desc: '%80 isabet oranına ulaş', target: 80, progress: 0, reward: 800, completed: false },
            { id: 3, title: 'Hayatta Kalma', desc: '5 dalga tamamla', target: 5, progress: 0, reward: 1000, completed: false },
            { id: 4, title: 'Zengin', desc: '5000 altın topla', target: 5000, progress: 0, reward: 2000, completed: false },
            { id: 5, title: 'Yüksek Skor', desc: '10000 puan kazan', target: 10000, progress: 0, reward: 1500, completed: false }
        ];
    },

    checkMissions() {
        this.missions.forEach(mission => {
            if (mission.completed) return;
            
            switch(mission.id) {
                case 1:
                    mission.progress = this.totalKills;
                    break;
                case 2:
                    mission.progress = this.getAccuracy();
                    break;
                case 3:
                    mission.progress = this.currentWave - 1;
                    break;
                case 4:
                    mission.progress = this.coins;
                    break;
                case 5:
                    mission.progress = this.score;
                    break;
            }
            
            if (mission.progress >= mission.target && !mission.completed) {
                mission.completed = true;
                this.coins += mission.reward;
                this.showToast(`✅ Görev Tamamlandı: ${mission.title} (+${mission.reward} 💰)`, 'success');
                this.completedMissions.push(mission.id);
            }
        });
    },

    startLevel(level) {
        this.currentLevel = level;
        this.gameState = 'playing';
        this.currentWave = 1;
        this.score = 0;
        this.health = this.maxHealth;
        this.shield = 0;
        this.energy = this.maxEnergy;
        this.combo = 1;
        this.enemies = [];
        this.bullets = [];
        this.powerups = [];
        this.particles = [];
        this.meteors = [];
        this.enemiesKilled = 0;
        this.shotsFired = 0;
        this.shotsHit = 0;
        this.levelTarget = 10 + (level - 1) * 5;
        this.waveEnemies = 5 + level * 2;
        this.gameTime = 0;
        this.waveStartTime = Date.now();
        
        const shipData = this.ships[this.currentShip];
        this.player = {
            x: this.canvas.width / 2,
            y: this.canvas.height - 100,
            width: 50,
            height: 50,
            speed: shipData.speed,
            damage: shipData.damage,
            maxHealth: shipData.health,
            health: shipData.health,
            fireRate: shipData.fireRate,
            lastShot: 0,
            icon: shipData.icon,
            angle: -Math.PI / 2,
            special: shipData.special,
            specialCooldown: 0
        };
        
        this.maxHealth = shipData.health;
        this.health = shipData.health;
        
        document.getElementById('mainMenu').style.display = 'none';
        document.getElementById('hud').style.display = 'block';
        
        if ('ontouchstart' in window) {
            document.getElementById('mobileControls').style.display = 'flex';
        }
        
        this.showWaveInfo();
        this.updateUI();
        this.lastTime = performance.now();
        this.gameLoop();
        this.showToast(`Seviye ${level} Başladı!`, 'info');
    },

    gameLoop(currentTime = 0) {
        if (this.gameState !== 'playing') return;
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;
        this.gameTime += this.deltaTime;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.shakeAmount > 0) {
            this.ctx.save();
            this.ctx.translate(
                Math.random() * this.shakeAmount - this.shakeAmount / 2,
                Math.random() * this.shakeAmount - this.shakeAmount / 2
            );
            this.shakeAmount *= 0.9;
        }
        
        this.update();
        this.draw();
        this.updateUI();
        
        if (this.shakeAmount > 0) {
            this.ctx.restore();
        }
        
        this.animationFrame = requestAnimationFrame((time) => this.gameLoop(time));
    },

    update() {
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            this.player.x = Math.max(25, this.player.x - this.player.speed);
        }
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            this.player.x = Math.min(this.canvas.width - 25, this.player.x + this.player.speed);
        }
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) {
            this.player.y = Math.max(25, this.player.y - this.player.speed);
        }
        if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) {
            this.player.y = Math.min(this.canvas.height - 25, this.player.y + this.player.speed);
        }
        
        if (this.touchControls.angle !== undefined) {
            const moveSpeed = this.player.speed * this.touchControls.distance;
            this.player.x += Math.cos(this.touchControls.angle) * moveSpeed;
            this.player.y += Math.sin(this.touchControls.angle) * moveSpeed;
            this.player.x = Math.max(25, Math.min(this.canvas.width - 25, this.player.x));
            this.player.y = Math.max(25, Math.min(this.canvas.height - 25, this.player.y));
        }
        
        if (this.keys[' '] || this.touchControls.shoot) {
            this.shoot();
        }
        
        this.energy = Math.min(this.maxEnergy, this.energy + 0.2);
        
        if (this.player.specialCooldown > 0) {
            this.player.specialCooldown -= this.deltaTime;
        }
        
        if (this.enemies.length < 10 && this.enemiesKilled < this.waveEnemies) {
            if (Math.random() < 0.02 * this.currentLevel) {
                this.spawnEnemy();
            }
        }
        
        if (Math.random() < 0.01) {
            this.spawnMeteor();
        }
        
        if (Math.random() < 0.003) {
            this.spawnPowerup();
        }
        
        if (this.enemiesKilled >= this.waveEnemies && this.enemies.length === 0) {
            this.completeWave();
        }
        
        this.bullets = this.bullets.filter(bullet => {
            bullet.x += bullet.vx;
            bullet.y += bullet.vy;
            return bullet.x > 0 && bullet.x < this.canvas.width &&
                   bullet.y > 0 && bullet.y < this.canvas.height;
        });
        
        this.enemies.forEach((enemy, index) => {
            enemy.y += enemy.speed;
            enemy.x += Math.sin(enemy.y * 0.03 + enemy.offset) * 2;
            
            if (Math.random() < 0.01 && enemy.canShoot) {
                this.enemyShoot(enemy);
            }
            
            if (enemy.y > this.canvas.height + 50) {
                this.enemies.splice(index, 1);
                return;
            }
            
            this.bullets.forEach((bullet, bIndex) => {
                if (!bullet.enemy && this.checkCollision(bullet, enemy)) {
                    enemy.health -= this.player.damage;
                    this.bullets.splice(bIndex, 1);
                    this.shotsHit++;
                    this.createExplosion(enemy.x, enemy.y, '#ffaa00', 20);
                    
                    if (enemy.health <= 0) {
                        this.destroyEnemy(enemy, index);
                    }
                }
            });
            
            if (this.checkCollision(this.player, enemy)) {
                this.takeDamage(20);
                this.destroyEnemy(enemy, index);
            }
        });
        
        this.meteors.forEach((meteor, index) => {
            meteor.y += meteor.speed;
            meteor.x += meteor.vx;
            meteor.rotation += 0.05;
            
            if (meteor.y > this.canvas.height + 50) {
                this.meteors.splice(index, 1);
                return;
            }
            
            if (this.checkCollision(this.player, meteor)) {
                this.takeDamage(30);
                this.meteors.splice(index, 1);
                this.createExplosion(meteor.x, meteor.y, '#ff6600', 30);
            }
        });
        
        this.powerups.forEach((powerup, index) => {
            powerup.y += 2;
            powerup.rotation += 0.1;
            
            if (powerup.y > this.canvas.height) {
                this.powerups.splice(index, 1);
                return;
            }
            
            if (this.checkCollision(this.player, powerup)) {
                this.activatePowerup(powerup.type);
                this.powerups.splice(index, 1);
            }
        });
        
        this.bullets.forEach((bullet, index) => {
            if (bullet.enemy && this.checkCollision(this.player, bullet)) {
                this.takeDamage(10);
                this.bullets.splice(index, 1);
            }
        });
        
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            p.alpha -= 0.02;
            return p.life > 0 && p.alpha > 0;
        });
        
        Object.keys(this.activePowerups).forEach(key => {
            if (this.activePowerups[key] < Date.now()) {
                delete this.activePowerups[key];
            }
        });
    },

    draw() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.canvas.width; i += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(i, 0);
            this.ctx.lineTo(i, this.canvas.height);
            this.ctx.stroke();
        }
        for (let i = 0; i < this.canvas.height; i += 50) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, i);
            this.ctx.lineTo(this.canvas.width, i);
            this.ctx.stroke();
        }
        
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.globalAlpha = p.alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(p.x, p.y, p.size, p.size);
            this.ctx.restore();
        });
        
        this.meteors.forEach(meteor => {
            this.ctx.save();
            this.ctx.translate(meteor.x, meteor.y);
            this.ctx.rotate(meteor.rotation);
            this.ctx.font = `${meteor.size}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(meteor.icon, 0, 0);
            this.ctx.restore();
        });
        
        this.ctx.save();
        this.ctx.translate(this.player.x, this.player.y);
        
        if (this.shield > 0) {
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 35, 0, Math.PI * 2);
            this.ctx.strokeStyle = 'rgba(0, 210, 255, 0.5)';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();
        }
        
        this.ctx.font = '50px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(this.player.icon, 0, 0);
        
        this.ctx.beginPath();
        this.ctx.arc(0, 15, 5, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ff6600';
        this.ctx.fill();
        
        this.ctx.restore();
        
        this.enemies.forEach(enemy => {
            this.ctx.save();
            this.ctx.font = '40px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(enemy.icon, enemy.x, enemy.y);
            
            const healthPercent = enemy.health / enemy.maxHealth;
            const barWidth = 40;
            this.ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            this.ctx.fillRect(enemy.x - barWidth/2, enemy.y - 30, barWidth, 4);
            this.ctx.fillStyle = '#00ff00';
            this.ctx.fillRect(enemy.x - barWidth/2, enemy.y - 30, barWidth * healthPercent, 4);
            
            this.ctx.restore();
        });
        
        this.bullets.forEach(bullet => {
            this.ctx.fillStyle = bullet.color;
            this.ctx.fillRect(bullet.x - bullet.width/2, bullet.y - bullet.height/2, bullet.width, bullet.height);
            this.ctx.save();
            this.ctx.globalAlpha = 0.3;
            this.ctx.fillRect(bullet.x - bullet.width*2, bullet.y - bullet.height*2, bullet.width*4, bullet.height*4);
            this.ctx.restore();
        });
        
        this.powerups.forEach(powerup => {
            this.ctx.save();
            this.ctx.translate(powerup.x, powerup.y);
            this.ctx.rotate(powerup.rotation);
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = powerup.color || '#00ffff';
            this.ctx.font = '35px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(powerup.icon, 0, 0);
            this.ctx.restore();
        });
    },

    shoot() {
        const now = Date.now();
        const fireRate = this.activePowerups.rapidFire ? this.player.fireRate / 2 : this.player.fireRate;
        
        if (now - this.player.lastShot > fireRate && this.energy >= 5) {
            this.bullets.push({
                x: this.player.x,
                y: this.player.y - 30,
                vx: 0,
                vy: -10,
                width: 4,
                height: 15,
                color: '#00ffff',
                enemy: false,
                damage: this.player.damage
            });
            
            this.player.lastShot = now;
            this.energy -= 5;
            this.shotsFired++;
            
            if (this.soundOn) {
                this.playSound('shoot');
            }
        }
    },

    enemyShoot(enemy) {
        this.bullets.push({
            x: enemy.x,
            y: enemy.y + 20,
            vx: 0,
            vy: 5,
            width: 4,
            height: 12,
            color: '#ff4444',
            enemy: true
        });
    },

    spawnEnemy() {
        const types = [
            { icon: '👾', health: 20, speed: 2, canShoot: true, points: 100 },
            { icon: '👽', health: 30, speed: 1.5, canShoot: true, points: 150 },
            { icon: '🛸', health: 40, speed: 3, canShoot: false, points: 200 },
            { icon: '💀', health: 50, speed: 2.5, canShoot: true, points: 250 },
            { icon: '☄️', health: 35, speed: 4, canShoot: false, points: 175 }
        ];
        
        const type = types[Math.floor(Math.random() * types.length)];
        
        this.enemies.push({
            x: Math.random() * (this.canvas.width - 60) + 30,
            y: -40,
            width: 40,
            height: 40,
            speed: type.speed + (this.currentLevel * 0.1),
            health: type.health + (this.currentLevel * 5),
            maxHealth: type.health + (this.currentLevel * 5),
            icon: type.icon,
            canShoot: type.canShoot,
            points: type.points * this.currentLevel,
            offset: Math.random() * 100
        });
    },

    spawnMeteor() {
        this.meteors.push({
            x: Math.random() * this.canvas.width,
            y: -50,
            size: 30 + Math.random() * 20,
            speed: 3 + Math.random() * 2,
            vx: (Math.random() - 0.5) * 2,
            rotation: 0,
            icon: '☄️',
            width: 40,
            height: 40
        });
    },

    spawnPowerup() {
        const types = [
            { type: 'health', icon: '❤️', color: '#ff0000' },
            { type: 'shield', icon: '🛡️', color: '#00d2ff' },
            { type: 'rapidFire', icon: '⚡', color: '#ffd700' },
            { type: 'coin', icon: '💰', color: '#ffa500' },
            { type: 'energy', icon: '⚡', color: '#00ff00' },
            { type: 'damage', icon: '💥', color: '#ff6600' }
        ];
        
        const powerup = types[Math.floor(Math.random() * types.length)];
        
        this.powerups.push({
            x: Math.random() * (this.canvas.width - 40) + 20,
            y: -30,
            width: 30,
            height: 30,
            type: powerup.type,
            icon: powerup.icon,
            color: powerup.color,
            rotation: 0
        });
    },

    activatePowerup(type) {
        switch(type) {
            case 'health':
                this.health = Math.min(this.maxHealth, this.health + 30);
                this.showToast('+30 Can!', 'success');
                break;
            case 'shield':
                this.shield = Math.min(this.maxShield, this.shield + 50);
                this.activePowerups.shield = Date.now() + 10000;
                this.showToast('Kalkan Aktif!', 'info');
                break;
            case 'rapidFire':
                this.activePowerups.rapidFire = Date.now() + 8000;
                this.showToast('Hızlı Ateş!', 'warning');
                break;
            case 'coin':
                const coinBonus = 50 * this.currentLevel;
                this.coins += coinBonus;
                this.showToast(`+${coinBonus} Altın!`, 'success');
                break;
            case 'energy':
                this.energy = this.maxEnergy;
                this.showToast('Enerji Dolu!', 'success');
                break;
            case 'damage':
                this.activePowerups.damage = Date.now() + 10000;
                this.showToast('Çift Hasar!', 'warning');
                break;
        }
        
        this.updatePowerupDisplay();
    },

    updatePowerupDisplay() {
        const display = document.getElementById('powerupDisplay');
        display.innerHTML = '';
        const now = Date.now();
        
        Object.keys(this.activePowerups).forEach(key => {
            if (this.activePowerups[key] > now) {
                const remaining = Math.ceil((this.activePowerups[key] - now) / 1000);
                const icons = {
                    shield: '🛡️',
                    rapidFire: '⚡',
                    damage: '💥'
                };
                
                display.innerHTML += `
                    <div class="powerup-item">
                        ${icons[key]} ${remaining}s
                    </div>
                `;
            }
        });
    },

    destroyEnemy(enemy, index) {
        this.enemies.splice(index, 1);
        const points = enemy.points * this.combo;
        this.score += points;
        this.coins += Math.floor(points / 10);
        this.enemiesKilled++;
        this.totalKills++;
        this.combo = Math.min(this.maxCombo, this.combo + 0.1);
        this.createExplosion(enemy.x, enemy.y, '#ff0000', 40);
        this.screenShake(5);
        this.showScorePopup(enemy.x, enemy.y, `+${points}`);
        
        if (this.soundOn) {
            this.playSound('explosion');
        }
        
        this.checkMissions();
    },

    takeDamage(amount) {
        if (this.shield > 0) {
            this.shield = Math.max(0, this.shield - amount);
            if (this.shield === 0) {
                this.showToast('Kalkan Kırıldı!', 'error');
            }
            return;
        }
        
        this.health -= amount;
        this.combo = 1;
        this.createExplosion(this.player.x, this.player.y, '#ff0000', 25);
        this.screenShake(8);
        
        if (this.health <= 0) {
            this.gameOver();
        }
    },

    screenShake(amount) {
        this.shakeAmount = amount;
    },

    createExplosion(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                size: Math.random() * 5 + 2,
                color: color,
                life: 40,
                alpha: 1
            });
        }
    },

    showScorePopup(x, y, text) {
        const popup = document.createElement('div');
        popup.style.position = 'fixed';
        popup.style.left = (this.canvas.offsetLeft + x) + 'px';
        popup.style.top = (this.canvas.offsetTop + y) + 'px';
        popup.style.color = '#ffd700';
        popup.style.fontWeight = 'bold';
        popup.style.fontSize = '24px';
        popup.style.pointerEvents = 'none';
        popup.style.zIndex = '1000';
        popup.style.animation = 'score-popup 1s ease-out forwards';
        popup.textContent = text;
        
        document.body.appendChild(popup);
        setTimeout(() => popup.remove(), 1000);
    },

    checkCollision(obj1, obj2) {
        const size1 = obj1.width || 30;
        const size2 = obj2.width || 30;
        return Math.abs(obj1.x - obj2.x) < (size1 + size2) / 2 &&
               Math.abs(obj1.y - obj2.y) < (size1 + size2) / 2;
    },

    completeWave() {
        this.currentWave++;
        this.waveEnemies += 3;
        const bonus = this.currentWave * 500;
        this.coins += bonus;
        this.score += bonus;
        
        this.showToast(`Dalga ${this.currentWave - 1} Tamamlandı! +${bonus} Bonus`, 'success');
        this.showWaveInfo();
        
        if (this.currentWave > 5) {
            this.completeLevel();
        }
    },

    showWaveInfo() {
        const waveInfo = document.getElementById('waveInfo');
        document.getElementById('waveNumber').textContent = this.currentWave;
        document.getElementById('enemiesRemaining').textContent = this.waveEnemies;
        
        waveInfo.style.display = 'block';
        waveInfo.style.animation = 'wave-popup 2s ease-out forwards';
        
        setTimeout(() => {
            waveInfo.style.display = 'none';
        }, 2000);
    },

    completeLevel() {
        const bonus = this.currentLevel * 1000;
        const timeBonus = Math.max(0, 5000 - Math.floor((Date.now() - this.waveStartTime) / 1000) * 100);
        const accuracyBonus = Math.floor(this.getAccuracy() * 50);
        
        this.coins += bonus + timeBonus + accuracyBonus;
        this.score += bonus;
        
        if (!this.unlockedLevels.includes(this.currentLevel + 1) && this.currentLevel < 50) {
            this.unlockedLevels.push(this.currentLevel + 1);
        }
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.showToast('🏆 Yeni Rekor!', 'success');
        }
        
        this.checkMissions();
        this.saveGame();
        
        this.gameState = 'menu';
        this.showLevelComplete(bonus, timeBonus, accuracyBonus);
    },

    gameOver() {
        this.gameState = 'menu';
        document.getElementById('hud').style.display = 'none';
        document.getElementById('mobileControls').style.display = 'none';
        
        this.addToLeaderboard(this.score);
        
        const earnedCoins = Math.floor(this.score / 10);
        this.coins += earnedCoins;
        
        this.showModal(`
            <div style="text-align: center;">
                <h2 style="font-size: 48px; color: #ff4757; margin-bottom: 20px;">OYUN BİTTİ</h2>
                <div style="font-size: 24px; color: white; margin: 20px 0;">
                    <div style="margin: 10px 0;">⭐ Puan: ${this.score}</div>
                    <div style="margin: 10px 0;">💰 Kazanılan: ${earnedCoins} Altın</div>
                    <div style="margin: 10px 0;">🎯 Seviye: ${this.currentLevel}</div>
                    <div style="margin: 10px 0;">🔥 Dalga: ${this.currentWave}</div>
                    <div style="margin: 10px 0;">🎯 İsabet: ${this.getAccuracy()}%</div>
                    <div style="margin: 10px 0;">💀 Düşman: ${this.enemiesKilled}</div>
                </div>
                <button class="menu-btn" onclick="game.closeModal(); game.startLevel(${this.currentLevel});" style="margin: 10px;">
                    🔄 Tekrar Dene
                </button>
                <button class="menu-btn" onclick="game.closeModal(); game.showMenu();" style="margin: 10px;">
                    🏠 Ana Menü
                </button>
            </div>
        `);
        
        this.saveGame();
    },

    showLevelComplete(bonus, timeBonus, accuracyBonus) {
        document.getElementById('hud').style.display = 'none';
        document.getElementById('mobileControls').style.display = 'none';
        
        this.showModal(`
            <div style="text-align: center;">
                <h2 style="font-size: 48px; color: #2ed573; margin-bottom: 20px;">🎉 SEVİYE TAMAMLANDI!</h2>
                <div style="font-size: 20px; color: white; margin: 20px 0;">
                    <div style="margin: 10px 0;">⭐ Puan: ${this.score}</div>
                    <div style="margin: 10px 0;">💰 Seviye Bonusu: ${bonus} Altın</div>
                    <div style="margin: 10px 0;">⏱️ Zaman Bonusu: ${timeBonus} Altın</div>
                    <div style="margin: 10px 0;">🎯 İsabet Bonusu: ${accuracyBonus} Altın</div>
                    <div style="margin: 10px 0;">🎯 İsabet Oranı: ${this.getAccuracy()}%</div>
                    <div style="margin: 10px 0;">💀 Düşman: ${this.enemiesKilled}</div>
                    ${this.currentLevel < 50 ? '<div style="margin: 20px 0; color: #4ade80; font-weight: bold;">✅ Yeni Seviye Açıldı!</div>' : '<div style="margin: 20px 0; color: #ffd700; font-weight: bold;">🏆 TÜM SEVİYELER TAMAMLANDI!</div>'}
                </div>
                <button class="menu-btn" onclick="game.closeModal(); game.startLevel(${this.currentLevel + 1});" style="margin: 10px;" ${this.currentLevel >= 50 ? 'disabled' : ''}>
                    ▶️ Sonraki Seviye
                </button>
                <button class="menu-btn" onclick="game.closeModal(); game.showLevels();" style="margin: 10px;">
                    🎯 Seviyeler
                </button>
                <button class="menu-btn" onclick="game.closeModal(); game.showMenu();" style="margin: 10px;">
                    🏠 Ana Menü
                </button>
            </div>
        `);
    },

    getAccuracy() {
        if (this.shotsFired === 0) return 0;
        return Math.floor((this.shotsHit / this.shotsFired) * 100);
    },

    updateUI() {
        document.getElementById('levelDisplay').textContent = `Seviye ${this.currentLevel}`;
        document.getElementById('scoreDisplay').textContent = this.score;
        document.getElementById('coinsDisplay').textContent = this.coins;
        document.getElementById('comboDisplay').textContent = `x${this.combo.toFixed(1)}`;
        document.getElementById('healthFill').style.width = `${(this.health / this.maxHealth) * 100}%`;
        document.getElementById('healthText').textContent = `${Math.max(0, Math.floor(this.health))}/${this.maxHealth}`;
        document.getElementById('shieldFill').style.width = `${(this.shield / this.maxShield) * 100}%`;
        document.getElementById('shieldText').textContent = Math.floor(this.shield);
        document.getElementById('energyFill').style.width = `${(this.energy / this.maxEnergy) * 100}%`;
        document.getElementById('accuracyPercent').textContent = this.getAccuracy() + '%';
        
        this.updatePowerupDisplay();
        this.updateRadar();
    },

    updateRadar() {
        const radarBlips = document.getElementById('radarBlips');
        if (!radarBlips) return;
        
        radarBlips.innerHTML = '';
        
        this.enemies.forEach(enemy => {
            const radarX = (enemy.x / this.canvas.width) * 150;
            const radarY = (enemy.y / this.canvas.height) * 150;
            
            const blip = document.createElement('div');
            blip.style.position = 'absolute';
            blip.style.left = radarX + 'px';
            blip.style.top = radarY + 'px';
            blip.style.width = '4px';
            blip.style.height = '4px';
            blip.style.background = '#ff0000';
            blip.style.borderRadius = '50%';
            radarBlips.appendChild(blip);
        });
    },

    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            cancelAnimationFrame(this.animationFrame);
            
            this.showModal(`
                <div style="text-align: center;">
                    <h2 style="font-size: 48px; margin-bottom: 30px;">⏸️ DURAKLAT</h2>
                    <button class="menu-btn" onclick="game.resume()">▶️ Devam Et</button>
                    <button class="menu-btn" onclick="game.closeModal(); game.showSettings();">⚙️ Ayarlar</button>
                    <button class="menu-btn" onclick="game.closeModal(); game.exitToMenu();">🏠 Ana Menü</button>
                </div>
            `);
        }
    },

    resume() {
        this.gameState = 'playing';
        this.closeModal();
        this.lastTime = performance.now();
        this.gameLoop();
    },

    exitToMenu() {
        this.gameState = 'menu';
        document.getElementById('hud').style.display = 'none';
        document.getElementById('mobileControls').style.display = 'none';
        cancelAnimationFrame(this.animationFrame);
        this.showMenu();
    },

    showMenu() {
        this.gameState = 'menu';
        const menu = document.getElementById('mainMenu');
        menu.style.display = 'flex';
        menu.innerHTML = `
            <div class="menu-content">
                <div class="menu-header">
                    <h1 class="menu-title typing-text">🚀 GALACTIC COMMANDER</h1>
                    <p class="menu-subtitle">Ultimate Space Combat Experience</p>
                </div>

                <div class="menu-buttons">
                    <button class="menu-btn primary-btn" onclick="game.showGameModes()">
                        <span class="btn-icon">🎮</span>
                        <span class="btn-text">Oyuna Başla</span>
                    </button>
                    <button class="menu-btn" onclick="game.continuePrevious()">
                        <span class="btn-icon">▶️</span>
                        <span class="btn-text">Devam Et</span>
                    </button>
                    <button class="menu-btn" onclick="game.showLevels()">
                        <span class="btn-icon">🎯</span>
                        <span class="btn-text">Seviyeler</span>
                    </button>
                    <button class="menu-btn" onclick="game.showShop()">
                        <span class="btn-icon">🛒</span>
                        <span class="btn-text">Mağaza</span>
                    </button>
                    <button class="menu-btn" onclick="game.showMissions()">
                        <span class="btn-icon">📋</span>
                        <span class="btn-text">Görevler</span>
                    </button>
                    <button class="menu-btn" onclick="game.showLeaderboard()">
                        <span class="btn-icon">🏆</span>
                        <span class="btn-text">Skor Tablosu</span>
                    </button>
                    <button class="menu-btn" onclick="game.showTutorial()">
                        <span class="btn-icon">📖</span>
                        <span class="btn-text">Nasıl Oynanır</span>
                    </button>
                    <button class="menu-btn" onclick="game.showSettings()">
                        <span class="btn-icon">⚙️</span>
                        <span class="btn-text">Ayarlar</span>
                    </button>
                    <button class="menu-btn" onclick="game.showCredits()">
                        <span class="btn-icon">ℹ️</span>
                        <span class="btn-text">Yapımcılar</span>
                    </button>
                </div>

                <div class="menu-footer">
                    <div class="version">v1.0.0</div>
                    <div class="social-links">
                        <a href="#" class="social-icon">📱</a>
                        <a href="#" class="social-icon">🌐</a>
                        <a href="#" class="social-icon">💬</a>
                    </div>
                </div>
            </div>
        `;
    },

    showGameModes() {
        const menu = document.getElementById('mainMenu');
        menu.innerHTML = `
            <div class="menu-content">
                <button class="back-btn" onclick="game.showMenu()" style="position: absolute; top: 20px; left: 20px;">⬅️ Geri</button>
                <div class="menu-header">
                    <h1 class="menu-title">🎮 OYUN MODLARI</h1>
                </div>
                <div class="menu-buttons">
                    <button class="menu-btn primary-btn" onclick="game.gameMode='campaign'; game.showLevels();">
                        <span class="btn-icon">📖</span>
                        <span class="btn-text">Kampanya Modu</span>
                    </button>
                    <button class="menu-btn" onclick="game.startEndlessMode();">
                        <span class="btn-icon">♾️</span>
                        <span class="btn-text">Sonsuz Mod</span>
                    </button>
                    <button class="menu-btn" onclick="game.startTimedMode();">
                        <span class="btn-icon">⏱️</span>
                        <span class="btn-text">Zamana Karşı</span>
                    </button>
                    <button class="menu-btn" onclick="game.startBossRush();">
                        <span class="btn-icon">👹</span>
                        <span class="btn-text">Boss Rush</span>
                    </button>
                </div>
            </div>
        `;
    },

    continuePrevious() {
        if (this.currentLevel > 1 || this.score > 0) {
            this.startLevel(this.currentLevel);
        } else {
            this.showToast('Devam edilecek oyun yok!', 'warning');
        }
    },

    showLevels() {
        const menu = document.getElementById('mainMenu');
        let levelsHTML = `
            <div class="menu-content" style="max-height: 80vh; overflow-y: auto;">
                <button class="back-btn" onclick="game.showMenu()" style="position: absolute; top: 20px; left: 20px;">⬅️ Geri</button>
                <div class="menu-header">
                    <h1 class="menu-title">🎯 SEVİYELER</h1>
                    <p class="menu-subtitle">50 Zorlu Seviye</p>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(100px, 1fr)); gap: 15px; margin-top: 20px;">
        `;
        
        for (let i = 1; i <= 50; i++) {
            const isUnlocked = this.unlockedLevels.includes(i);
            const isCompleted = this.unlockedLevels.includes(i + 1);
            const style = `
                padding: 20px;
                background: ${!isUnlocked ? 'rgba(255,255,255,0.1)' : isCompleted ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'};
                border: 2px solid rgba(255,255,255,0.3);
                border-radius: 15px;
                cursor: ${isUnlocked ? 'pointer' : 'not-allowed'};
                opacity: ${!isUnlocked ? '0.5' : '1'};
                transition: all 0.3s;
                text-align: center;
                color: white;
                font-weight: bold;
            `;
            
            levelsHTML += `
                <div style="${style}" 
                     onmouseover="if(${isUnlocked}) this.style.transform='scale(1.05)'"
                     onmouseout="this.style.transform='scale(1)'"
                     onclick="${isUnlocked ? `game.startLevel(${i})` : ''}">
                    <div style="font-size: 32px;">${!isUnlocked ? '🔒' : isCompleted ? '⭐' : '🎯'}</div>
                    <div style="font-size: 18px; margin-top: 10px;">Seviye ${i}</div>
                    ${isCompleted ? '<div style="font-size: 12px; color: #4ade80; margin-top: 5px;">Tamamlandı</div>' : ''}
                </div>
            `;
        }
        
        levelsHTML += '</div></div>';
        menu.innerHTML = levelsHTML;
    },

    showShop() {
        const menu = document.getElementById('mainMenu');
        let shopHTML = `
            <div class="menu-content" style="max-height: 80vh; overflow-y: auto;">
                <button class="back-btn" onclick="game.showMenu()" style="position: absolute; top: 20px; left: 20px;">⬅️ Geri</button>
                <div class="menu-header">
                    <h1 class="menu-title">🛒 MAĞAZA</h1>
                    <p class="menu-subtitle" style="font-size: 24px; color: #ffd700;">💰 ${this.coins} Altın</p>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; margin-top: 20px;">
        `;
        
        this.ships.forEach((ship, index) => {
            const isOwned = this.ownedShips.includes(index);
            const isEquipped = this.currentShip === index;
            const canBuy = this.coins >= ship.price;
            
            shopHTML += `
                <div style="background: ${isEquipped ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'rgba(255,255,255,0.1)'}; 
                            padding: 20px; border-radius: 15px; border: 2px solid ${isOwned ? '#4ade80' : 'rgba(255,255,255,0.2)'};
                            text-align: center; color: white; transition: all 0.3s;"
                     onmouseover="this.style.transform='translateY(-5px)'"
                     onmouseout="this.style.transform='translateY(0)'">
                    <div style="font-size: 60px; margin-bottom: 10px;">${ship.icon}</div>
                    <div style="font-weight: bold; font-size: 20px; margin-bottom: 10px;">${ship.name}</div>
                    <div style="font-size: 14px; opacity: 0.8; margin-bottom: 15px;">
                        ⚡ Hız: ${ship.speed} | 💥 Güç: ${ship.damage}<br>
                        ❤️ Can: ${ship.health} | 🔫 Ateş: ${ship.fireRate}ms
                    </div>
                    ${isOwned ? 
                        (isEquipped ? 
                            '<button class="menu-btn" disabled style="opacity: 0.5;">✅ Kullanılıyor</button>' : 
                            `<button class="menu-btn" onclick="game.equipShip(${index})">🎯 Kullan</button>`
                        ) : 
                        `<button class="menu-btn" onclick="game.buyShip(${index})" ${!canBuy ? 'disabled style="opacity: 0.5;"' : ''}>💰 ${ship.price} Altın</button>`
                    }
                </div>
            `;
        });
        
        shopHTML += '</div></div>';
        menu.innerHTML = shopHTML;
    },

    buyShip(index) {
        const ship = this.ships[index];
        if (this.coins >= ship.price && !this.ownedShips.includes(index)) {
            this.coins -= ship.price;
            this.ownedShips.push(index);
            this.saveGame();
            this.showToast(`${ship.name} satın alındı!`, 'success');
            this.showShop();
        } else if (this.coins < ship.price) {
            this.showToast('Yetersiz altın!', 'error');
        }
    },

    equipShip(index) {
        this.currentShip = index;
        this.saveGame();
        this.showToast(`${this.ships[index].name} donatıldı!`, 'success');
        this.showShop();
    },

    showMissions() {
        const menu = document.getElementById('mainMenu');
        let missionsHTML = `
            <div class="menu-content" style="max-height: 80vh; overflow-y: auto;">
                <button class="back-btn" onclick="game.showMenu()" style="position: absolute; top: 20px; left: 20px;">⬅️ Geri</button>
                <div class="menu-header">
                    <h1 class="menu-title">📋 GÖREVLER</h1>
                    <p class="menu-subtitle">Görevleri tamamlayarak ödül kazan!</p>
                </div>
                <div style="margin-top: 20px;">
        `;
        
        this.missions.forEach(mission => {
            const progress = Math.min(100, (mission.progress / mission.target) * 100);
            const isCompleted = mission.completed;
            
            missionsHTML += `
                <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 15px; margin-bottom: 15px;
                            border: 2px solid ${isCompleted ? '#4ade80' : 'rgba(255,255,255,0.2)'}; color: white;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div>
                            <div style="font-size: 20px; font-weight: bold;">${isCompleted ? '✅' : '📌'} ${mission.title}</div>
                            <div style="font-size: 14px; opacity: 0.8; margin-top: 5px;">${mission.desc}</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 24px; color: #ffd700;">💰 ${mission.reward}</div>
                            <div style="font-size: 14px; opacity: 0.8;">${mission.progress}/${mission.target}</div>
                        </div>
                    </div>
                    <div style="width: 100%; height: 10px; background: rgba(0,0,0,0.3); border-radius: 5px; overflow: hidden;">
                        <div style="width: ${progress}%; height: 100%; background: ${isCompleted ? '#4ade80' : 'linear-gradient(90deg, #667eea, #764ba2)'}; transition: width 0.3s;"></div>
                    </div>
                </div>
            `;
        });
        
        missionsHTML += '</div></div>';
        menu.innerHTML = missionsHTML;
    },

    showLeaderboard() {
        const menu = document.getElementById('mainMenu');
        
        this.leaderboard.sort((a, b) => b.score - a.score);
        const top10 = this.leaderboard.slice(0, 10);
        
        let leaderboardHTML = `
            <div class="menu-content" style="max-height: 80vh; overflow-y: auto;">
                <button class="back-btn" onclick="game.showMenu()" style="position: absolute; top: 20px; left: 20px;">⬅️ Geri</button>
                <div class="menu-header">
                    <h1 class="menu-title">🏆 SKOR TABLOSU</h1>
                    <p class="menu-subtitle">En İyi 10 Skor</p>
                </div>
                <div style="margin-top: 20px;">
        `;
        
        if (top10.length === 0) {
            leaderboardHTML += `
                <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.5);">
                    Henüz skor yok. İlk sen ol!
                </div>
            `;
        } else {
            top10.forEach((entry, index) => {
                const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
                leaderboardHTML += `
                    <div style="background: rgba(255,255,255,0.1); padding: 15px 20px; border-radius: 10px; margin-bottom: 10px;
                                display: flex; justify-content: space-between; align-items: center; color: white;
                                border: 2px solid ${index < 3 ? '#ffd700' : 'rgba(255,255,255,0.2)'};">
                        <div style="font-size: 24px; font-weight: bold; width: 60px;">${medal}</div>
                        <div style="flex: 1;">
                            <div style="font-size: 16px; opacity: 0.8;">${new Date(entry.date).toLocaleDateString('tr-TR')}</div>
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 24px; font-weight: bold; color: #ffd700;">⭐ ${entry.score}</div>
                            <div style="font-size: 14px; opacity: 0.8;">Seviye ${entry.level}</div>
                        </div>
                    </div>
                `;
            });
        }
        
        leaderboardHTML += '</div></div>';
        menu.innerHTML = leaderboardHTML;
    },

    addToLeaderboard(score) {
        this.leaderboard.push({
            score: score,
            level: this.currentLevel,
            date: Date.now()
        });
        this.saveGame();
    },

    showTutorial() {
        this.showModal(`
            <div style="color: white;">
                <h2 style="font-size: 36px; text-align: center; margin-bottom: 30px;">📖 NASIL OYNANIR</h2>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 24px; margin-bottom: 10px;">⌨️ Kontroller</h3>
                    <p style="line-height: 1.8; opacity: 0.9;">
                        <strong>Hareket:</strong> Ok Tuşları veya W/A/S/D<br>
                        <strong>Ateş:</strong> Space (Boşluk)<br>
                        <strong>Özel Yetenek:</strong> E Tuşu<br>
                        <strong>Duraklat:</strong> ESC
                    </p>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 24px; margin-bottom: 10px;">🎯 Oyun Hedefi</h3>
                    <p style="line-height: 1.8; opacity: 0.9;">
                        Düşman dalgalarını yok et ve seviyeleri geç! Her seviyede 5 dalga var. 
                        Düşmanları vurarak puan ve altın kazan. Power-up'ları topla ve gemini geliştir!
                    </p>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="font-size: 24px; margin-bottom: 10px;">⚡ Power-Up'lar</h3>
                    <p style="line-height: 1.8; opacity: 0.9;">
                        ❤️ <strong>Can:</strong> +30 sağlık<br>
                        🛡️ <strong>Kalkan:</strong> 10 saniye koruma<br>
                        ⚡ <strong>Hızlı Ateş:</strong> 8 saniye çift hız<br>
                        💰 <strong>Altın:</strong> Bonus para<br>
                        💥 <strong>Hasar:</strong> 10 saniye çift hasar
                    </p>
                </div>
                
                <div>
                    <h3 style="font-size: 24px; margin-bottom: 10px;">💡 İpuçları</h3>
                    <p style="line-height: 1.8; opacity: 0.9;">
                        • Düşman ateşlerinden kaçın!<br>
                        • Combo'nu yüksek tut, daha fazla puan kazan<br>
                        • Görevleri tamamla ve ödül kazan<br>
                        • Mağazadan güçlü gemiler satın al<br>
                        • Meteora çarpmamaya dikkat et!
                    </p>
                </div>
                
                <button class="menu-btn" onclick="game.closeModal()" style="margin-top: 30px; width: 100%;">
                    ✅ Anladım
                </button>
            </div>
        `);
    },

    showSettings() {
        this.showModal(`
            <div style="color: white;">
                <h2 style="font-size: 36px; text-align: center; margin-bottom: 30px;">⚙️ AYARLAR</h2>
                
                <div style="margin-bottom: 20px;">
                    <label style="font-size: 18px; display: block; margin-bottom: 10px;">🔊 Ses Efektleri</label>
                    <button class="menu-btn" onclick="game.toggleSound(); game.showSettings();" style="width: 100%;">
                        ${this.soundOn ? '✅ Açık' : '❌ Kapalı'}
                    </button>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="font-size: 18px; display: block; margin-bottom: 10px;">🎨 Tema</label>
                    <button class="menu-btn" onclick="game.toggleThemeMode(); game.showSettings();" style="width: 100%;">
                        ${this.themeMode === 'dark' ? '🌙 Karanlık' : '☀️ Aydınlık'}
                    </button>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <label style="font-size: 18px; display: block; margin-bottom: 10px;">🎯 Zorluk</label>
                    <select onchange="game.difficulty = this.value; game.saveGame();" style="width: 100%; padding: 15px; border-radius: 10px; background: rgba(255,255,255,0.1); border: 2px solid rgba(255,255,255,0.2); color: white; font-size: 16px;">
                        <option value="easy" ${this.difficulty === 'easy' ? 'selected' : ''}>Kolay</option>
                        <option value="normal" ${this.difficulty === 'normal' ? 'selected' : ''}>Normal</option>
                        <option value="hard" ${this.difficulty === 'hard' ? 'selected' : ''}>Zor</option>
                        <option value="expert" ${this.difficulty === 'expert' ? 'selected' : ''}>Uzman</option>
                    </select>
                </div>
                
                <button class="menu-btn" onclick="game.resetProgress()" style="background: linear-gradient(135deg, #ff4757, #ff6348); margin-top: 20px; width: 100%;">
                    🗑️ İlerlemeyi Sıfırla
                </button>
                
                <button class="menu-btn" onclick="game.closeModal()" style="margin-top: 10px; width: 100%;">
                    ✅ Kapat
                </button>
            </div>
        `);
    },

    showCredits() {
        this.showModal(`
            <div style="color: white; text-align: center;">
                <h2 style="font-size: 36px; margin-bottom: 30px;">ℹ️ YAPIMCILAR</h2>
                
                <div style="font-size: 80px; margin: 30px 0;">🚀</div>
                
                <h3 style="font-size: 28px; margin-bottom: 20px;">GALACTIC COMMANDER</h3>
                <p style="font-size: 18px; opacity: 0.8; margin-bottom: 30px;">Ultimate Space Combat Experience</p>
                
                <div style="margin: 30px 0; line-height: 2;">
                    <p><strong>Oyun Tasarımı:</strong> Space Games Studio</p>
                    <p><strong>Programlama:</strong> AI Assistant</p>
                    <p><strong>Grafik & UI:</strong> Modern Web Design</p>
                    <p><strong>Ses Tasarımı:</strong> Audio FX Team</p>
                </div>
                
                <div style="margin: 40px 0;">
                    <p style="font-size: 16px; opacity: 0.7;">Versiyon 1.0.0</p>
                    <p style="font-size: 14px; opacity: 0.5; margin-top: 10px;">© 2024 Galactic Commander. Tüm hakları saklıdır.</p>
                </div>
                
                <div style="margin-top: 30px;">
                    <p style="font-size: 20px;">🙏 Oynadığınız için teşekkürler!</p>
                </div>
                
                <button class="menu-btn" onclick="game.closeModal()" style="margin-top: 30px; width: 100%;">
                    ✅ Kapat
                </button>
            </div>
        `);
    },

    useSpecialAbility() {
        if (this.player.specialCooldown > 0 || this.energy < 50) {
            this.showToast('Özel yetenek hazır değil!', 'warning');
            return;
        }
        
        this.energy -= 50;
        this.player.specialCooldown = 10;
        
        switch(this.player.special) {
            case 'speed_boost':
                this.activePowerups.speedBoost = Date.now() + 5000;
                this.player.speed *= 1.5;
                setTimeout(() => { this.player.speed /= 1.5; }, 5000);
                this.showToast('🚀 Hız Artışı!', 'success');
                break;
            case 'rapid_fire':
                this.activePowerups.rapidFire = Date.now() + 8000;
                this.showToast('⚡ Hızlı Ateş!', 'success');
                break;
            case 'shield':
                this.shield = this.maxShield;
                this.showToast('🛡️ Kalkan Aktif!', 'success');
                break;
            case 'missile':
                for (let i = 0; i < 10; i++) {
                    setTimeout(() => {
                        this.bullets.push({
                            x: this.player.x,
                            y: this.player.y - 30,
                            vx: (Math.random() - 0.5) * 4,
                            vy: -15,
                            width: 6,
                            height: 20,
                            color: '#ff6600',
                            enemy: false,
                            damage: this.player.damage * 2
                        });
                    }, i * 100);
                }
                this.showToast('🚀 Füze Saldırısı!', 'warning');
                break;
            default:
                this.showToast('💫 Özel Yetenek!', 'success');
        }
    },

    startEndlessMode() {
        this.gameMode = 'endless';
        this.startLevel(1);
        this.showToast('♾️ Sonsuz Mod Başladı!', 'info');
    },

    startTimedMode() {
        this.gameMode = 'timed';
        this.startLevel(1);
        this.showToast('⏱️ Zamana Karşı Mod Başladı!', 'info');
    },

    startBossRush() {
        this.gameMode = 'bossrush';
        this.showToast('👹 Boss Rush henüz yapım aşamasında!', 'warning');
    },

    resetProgress() {
        if (confirm('Tüm ilerleme silinecek. Emin misiniz?')) {
            this.unlockedLevels = [1];
            this.coins = 1000;
            this.ownedShips = [0];
            this.currentShip = 0;
            this.highScore = 0;
            this.completedMissions = [];
            this.leaderboard = [];
            this.initMissions();
            this.saveGame();
            this.showToast('İlerleme sıfırlandı!', 'success');
            this.closeModal();
            this.showMenu();
        }
    },

    playSound(type) {
        if (!this.soundOn) return;
        // Basit ses efekti simulasyonu (gerçek ses dosyaları eklenebilir)
        console.log(`🔊 Sound: ${type}`);
    },

    saveGame() {
        const saveData = {
            coins: this.coins,
            highScore: this.highScore,
            unlockedLevels: this.unlockedLevels,
            ownedShips: this.ownedShips,
            currentShip: this.currentShip,
            soundOn: this.soundOn,
            themeMode: this.themeMode,
            difficulty: this.difficulty,
            completedMissions: this.completedMissions,
            leaderboard: this.leaderboard,
            totalKills: this.totalKills
        };
        localStorage.setItem('galacticCommanderSave', JSON.stringify(saveData));
    },

    loadGame() {
        const saveData = localStorage.getItem('galacticCommanderSave');
        if (saveData) {
            try {
                const data = JSON.parse(saveData);
                this.coins = data.coins || 1000;
                this.highScore = data.highScore || 0;
                this.unlockedLevels = data.unlockedLevels || [1];
                this.ownedShips = data.ownedShips || [0];
                this.currentShip = data.currentShip || 0;
                this.soundOn = data.soundOn !== undefined ? data.soundOn : true;
                this.themeMode = data.themeMode || 'dark';
                this.difficulty = data.difficulty || 'normal';
                this.completedMissions = data.completedMissions || [];
                this.leaderboard = data.leaderboard || [];
                this.totalKills = data.totalKills || 0;
                
                if (this.themeMode === 'light') {
                    document.body.classList.add('light-mode');
                }
                
                console.log('✅ Oyun yüklendi');
            } catch (e) {
                console.error('❌ Oyun yüklenemedi:', e);
            }
        }
    },

    showModal(content) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = content;
        modal.classList.add('show');
    },

    closeModal() {
        const modal = document.getElementById('modal');
        modal.classList.remove('show');
    }
};

// Initialize game when page loads
window.addEventListener('load', () => {
    game.init();
});