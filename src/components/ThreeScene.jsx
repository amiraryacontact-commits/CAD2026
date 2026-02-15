import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

const ThreeScene = ({ config, variant = 'default' }) => {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const cityRef = useRef(null);
    const mouseRef = useRef(new THREE.Vector2());

    useEffect(() => {
        const isStudio = variant === 'studio';

        // STUDIO VARIANT: clean, standard Three.js workspace with custom orbit controls
        if (isStudio) {
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(
                45,
                window.innerWidth / window.innerHeight,
                0.1,
                1000
            );
            camera.position.set(18, 18, 24);

            const renderer = new THREE.WebGLRenderer({ antialias: true });
            renderer.setSize(window.innerWidth, window.innerHeight);
            renderer.setPixelRatio(window.devicePixelRatio);
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;

            mountRef.current.appendChild(renderer.domElement);

            const bgColor = config.fogColor || 0x111111;
            scene.background = new THREE.Color(bgColor);
            scene.fog = new THREE.Fog(bgColor, 20, 120);

            // Ground plane
            const planeGeo = new THREE.PlaneGeometry(100, 100);
            const planeMat = new THREE.MeshStandardMaterial({
                color: 0x111111,
                roughness: 0.8,
                metalness: 0.1,
            });
            const ground = new THREE.Mesh(planeGeo, planeMat);
            ground.rotation.x = -Math.PI / 2;
            ground.receiveShadow = true;
            scene.add(ground);

            // Grid helper
            const grid = new THREE.GridHelper(100, 100, 0x444444, 0x222222);
            scene.add(grid);

            // Lights
            const ambient = new THREE.AmbientLight(0xffffff, 0.4);
            scene.add(ambient);

            const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
            dirLight.position.set(30, 50, 20);
            dirLight.castShadow = true;
            dirLight.shadow.mapSize.width = 2048;
            dirLight.shadow.mapSize.height = 2048;
            scene.add(dirLight);

            const backLight = new THREE.DirectionalLight(0xffffff, 0.3);
            backLight.position.set(-20, 30, -10);
            scene.add(backLight);

            // Simple custom orbit / pan / zoom controls
            const target = new THREE.Vector3(0, 0, 0);
            const spherical = new THREE.Spherical();
            spherical.setFromVector3(camera.position.clone().sub(target));

            let isDragging = false;
            let isPanning = false;
            let lastX = 0;
            let lastY = 0;

            const onMouseDown = (event) => {
                event.preventDefault();
                if (event.button === 0) {
                    isDragging = true; // rotate
                } else if (event.button === 2 || event.button === 1) {
                    isPanning = true; // pan
                }
                lastX = event.clientX;
                lastY = event.clientY;
            };

            const onMouseMove = (event) => {
                if (!isDragging && !isPanning) return;
                const deltaX = event.clientX - lastX;
                const deltaY = event.clientY - lastY;
                lastX = event.clientX;
                lastY = event.clientY;

                const rotateSpeed = 0.005;
                const panSpeed = 0.01 * spherical.radius;

                if (isDragging) {
                    spherical.theta -= deltaX * rotateSpeed;
                    spherical.phi -= deltaY * rotateSpeed;
                    const EPS = 0.001;
                    const maxPhi = Math.PI / 2 - EPS;
                    const minPhi = EPS;
                    spherical.phi = Math.max(minPhi, Math.min(maxPhi, spherical.phi));
                } else if (isPanning) {
                    const panX = (-deltaX * panSpeed);
                    const panZ = (deltaY * panSpeed);
                    target.x += panX;
                    target.z += panZ;
                }

                camera.position.setFromSpherical(spherical).add(target);
                camera.lookAt(target);
            };

            const endDrag = () => {
                isDragging = false;
                isPanning = false;
            };

            const onWheel = (event) => {
                event.preventDefault();
                const zoomFactor = 1 + event.deltaY * 0.001;
                spherical.radius *= zoomFactor;
                spherical.radius = Math.max(5, Math.min(150, spherical.radius));
                camera.position.setFromSpherical(spherical).add(target);
                camera.lookAt(target);
            };

            renderer.domElement.addEventListener('mousedown', onMouseDown);
            renderer.domElement.addEventListener('mousemove', onMouseMove);
            window.addEventListener('mouseup', endDrag);
            renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
            renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

            const onResize = () => {
                camera.aspect = window.innerWidth / window.innerHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(window.innerWidth, window.innerHeight);
            };

            window.addEventListener('resize', onResize);

            const animateStudio = () => {
                requestAnimationFrame(animateStudio);
                renderer.render(scene, camera);
            };

            animateStudio();

            // store refs (optional)
            sceneRef.current = scene;
            cameraRef.current = camera;
            rendererRef.current = renderer;

            return () => {
                window.removeEventListener('resize', onResize);
                window.removeEventListener('mouseup', endDrag);
                renderer.domElement.removeEventListener('mousedown', onMouseDown);
                renderer.domElement.removeEventListener('mousemove', onMouseMove);
                renderer.domElement.removeEventListener('wheel', onWheel);
                mountRef.current?.removeChild(renderer.domElement);
                renderer.dispose();
            };
        }

        // DEFAULT (HOME) VARIANT: existing animated city scene
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
            20,
            window.innerWidth / window.innerHeight,
            1,
            500
        );
        camera.position.set(0, 2, 14);

        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(window.innerWidth, window.innerHeight);

        if (window.innerWidth > 800) {
            renderer.shadowMap.enabled = true;
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            renderer.shadowMap.needsUpdate = true;
        }

        mountRef.current.appendChild(renderer.domElement);

        scene.background = new THREE.Color(config.fogColor);
        scene.fog = new THREE.Fog(config.fogColor, 10, 16);

        const city = new THREE.Object3D();
        const smoke = new THREE.Object3D();
        const town = new THREE.Object3D();

        const mathRandom = (num = 8) => {
            return -Math.random() * num + Math.random() * num;
        };

        let setTintNum = true;
        const setTintColor = () => {
            setTintNum = !setTintNum;
            return 0x000000;
        };

        const segments = 1;
        for (let i = 1; i < config.buildingCount; i++) {
            const geometry = new THREE.BoxGeometry(1, 1, 1, segments, segments, segments);
            const material = new THREE.MeshStandardMaterial({
                color: setTintColor(),
                wireframe: false,
                flatShading: true,
                side: THREE.DoubleSide,
            });

            const cube = new THREE.Mesh(geometry, material);
            const floor = new THREE.Mesh(geometry, material);

            cube.castShadow = true;
            cube.receiveShadow = true;
            cube.rotationValue = 0.1 + Math.abs(mathRandom(8));

            floor.scale.y = 0.05;
            cube.scale.y = 0.1 + Math.abs(mathRandom(8));

            const cubeWidth = 0.9;
            cube.scale.x = cube.scale.z = cubeWidth + mathRandom(1 - cubeWidth);
            cube.position.x = Math.round(mathRandom());
            cube.position.z = Math.round(mathRandom());

            floor.position.set(cube.position.x, 0, cube.position.z);

            town.add(floor);
            town.add(cube);
        }

        const gmaterial = new THREE.MeshToonMaterial({
            color: config.particleColor,
            side: THREE.DoubleSide,
        });
        const gparticular = new THREE.CircleGeometry(0.01, 3);
        const aparticular = 5;

        for (let h = 1; h < config.particleCount; h++) {
            const particular = new THREE.Mesh(gparticular, gmaterial);
            particular.position.set(
                mathRandom(aparticular),
                mathRandom(aparticular),
                mathRandom(aparticular)
            );
            particular.rotation.set(mathRandom(), mathRandom(), mathRandom());
            smoke.add(particular);
        }

        const pmaterial = new THREE.MeshStandardMaterial({
            color: 0x000000,
            side: THREE.DoubleSide,
            roughness: 0.9,
            metalness: 0.3,
            opacity: 0.9,
            transparent: true,
        });
        const pgeometry = new THREE.PlaneGeometry(60, 60);
        const pelement = new THREE.Mesh(pgeometry, pmaterial);
        pelement.rotation.x = (-90 * Math.PI) / 180;
        pelement.position.y = -0.001;
        pelement.receiveShadow = true;

        city.add(pelement);

        const ambientLight = new THREE.AmbientLight(0xffffff, config.ambientLight);
        const lightFront = new THREE.SpotLight(0xffffff, config.spotLight, 30);
        const lightBack = new THREE.PointLight(0xffffff, 0.5);

        lightFront.rotation.x = (45 * Math.PI) / 180;
        lightFront.rotation.z = (-45 * Math.PI) / 180;
        lightFront.position.set(5, 5, 5);
        lightFront.castShadow = true;
        lightFront.shadow.mapSize.width = 6000;
        lightFront.shadow.mapSize.height = lightFront.shadow.mapSize.width;
        lightFront.penumbra = 0.1;
        lightBack.position.set(0, 6, 0);

        scene.add(ambientLight);
        city.add(lightFront);
        scene.add(lightBack);
        scene.add(city);

        smoke.position.y = 2;
        city.add(smoke);
        city.add(town);

        const gridHelper = new THREE.GridHelper(60, 120, 0xff0000, 0x000000);
        city.add(gridHelper);

        let createCarPos = true;
        const createCars = (cScale = 2, cPos = 20, cColor = config.carColor) => {
            const cMat = new THREE.MeshToonMaterial({ color: cColor, side: THREE.DoubleSide });
            const cGeo = new THREE.BoxGeometry(1, cScale / 40, cScale / 40);
            const cElem = new THREE.Mesh(cGeo, cMat);
            const cAmp = 3;

            if (createCarPos) {
                createCarPos = false;
                cElem.position.x = -cPos;
                cElem.position.z = mathRandom(cAmp);
                gsap.to(cElem.position, {
                    duration: 3 / config.carSpeed,
                    x: cPos,
                    repeat: -1,
                    yoyo: true,
                    delay: mathRandom(3),
                });
            } else {
                createCarPos = true;
                cElem.position.x = mathRandom(cAmp);
                cElem.position.z = -cPos;
                cElem.rotation.y = (90 * Math.PI) / 180;
                gsap.to(cElem.position, {
                    duration: 5 / config.carSpeed,
                    z: cPos,
                    repeat: -1,
                    yoyo: true,
                    delay: mathRandom(3),
                    ease: 'power1.inOut',
                });
            }
            cElem.receiveShadow = true;
            cElem.castShadow = true;
            cElem.position.y = Math.abs(mathRandom(5));
            city.add(cElem);
        };

        for (let i = 0; i < config.carCount; i++) {
            createCars(0.1, 20);
        }

        const onMouseMove = (event) => {
            event.preventDefault();
            mouseRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
            mouseRef.current.y = -(event.clientY / window.innerHeight) * 2 + 1;
        };

        const onDocumentTouchStart = (event) => {
            if (event.touches.length === 1) {
                event.preventDefault();
                mouseRef.current.x = event.touches[0].pageX - window.innerWidth / 2;
                mouseRef.current.y = event.touches[0].pageY - window.innerHeight / 2;
            }
        };

        const onDocumentTouchMove = (event) => {
            if (event.touches.length === 1) {
                event.preventDefault();
                mouseRef.current.x = event.touches[0].pageX - window.innerWidth / 2;
                mouseRef.current.y = event.touches[0].pageY - window.innerHeight / 2;
            }
        };

        window.addEventListener('mousemove', onMouseMove, false);
        window.addEventListener('touchstart', onDocumentTouchStart, false);
        window.addEventListener('touchmove', onDocumentTouchMove, false);

        const onWindowResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', onWindowResize, false);

        const animate = () => {
            requestAnimationFrame(animate);

            city.rotation.y -= ((mouseRef.current.x * 8) - camera.rotation.y) * config.cameraSpeed;
            city.rotation.x -= (-(mouseRef.current.y * 2) - camera.rotation.x) * config.cameraSpeed;
            if (city.rotation.x < -0.05) city.rotation.x = -0.05;
            else if (city.rotation.x > 1) city.rotation.x = 1;

            smoke.rotation.y += 0.01;
            smoke.rotation.x += 0.01;

            camera.lookAt(city.position);
            renderer.render(scene, camera);
        };

        animate();

        sceneRef.current = scene;
        cameraRef.current = camera;
        rendererRef.current = renderer;
        cityRef.current = city;

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('touchstart', onDocumentTouchStart);
            window.removeEventListener('touchmove', onDocumentTouchMove);
            window.removeEventListener('resize', onWindowResize);
            mountRef.current?.removeChild(renderer.domElement);
            renderer.dispose();
        };
    }, [config, variant]);

    return <div ref={mountRef} style={{ width: '100%', height: '100vh' }} />;
};

export default ThreeScene;
