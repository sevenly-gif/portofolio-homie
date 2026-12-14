
document.addEventListener("DOMContentLoaded", () => {
    const year = document.querySelector("#year");
    if (year) year.textContent = new Date().getFullYear();

    const links = document.querySelectorAll(".nav-link");
    const sections = [...document.querySelectorAll("main section[id]")];
    const header = document.querySelector(".site-header");
    const navigation = document.querySelector(".glass-nav");
    const movePillTo = (link) => {
        if (!navigation || !link) return;
        navigation.style.setProperty("--nav-pill-x", `${link.offsetLeft}px`);
        navigation.style.setProperty("--nav-pill-width", `${link.offsetWidth}px`);
        navigation.classList.add("has-active-pill");
    };
    const moveActivePill = () => movePillTo(navigation?.querySelector(".nav-link.active"));
    const updateActiveLink = () => {
        header?.classList.toggle("is-scrolled", window.scrollY > 12);
        const activeLine = window.innerHeight * 0.45;
        const currentSection = sections.filter((section) => section.getBoundingClientRect().top <= activeLine).pop();
        if (currentSection) {
            links.forEach((link) => {
                link.classList.toggle("active", link.getAttribute("href") === `#${currentSection.id}`);
            });
        }
        moveActivePill();
    };

    links.forEach((link) => {
        link.addEventListener("pointerenter", () => movePillTo(link));
        link.addEventListener("focus", () => movePillTo(link));
        link.addEventListener("click", () => {
            links.forEach((item) => item.classList.toggle("active", item === link));
            moveActivePill();
        });
    });
    navigation?.addEventListener("pointerleave", moveActivePill);
    navigation?.addEventListener("focusout", (event) => {
        if (!navigation.contains(event.relatedTarget)) moveActivePill();
    });
    window.addEventListener("scroll", updateActiveLink, { passive: true });
    window.addEventListener("resize", moveActivePill, { passive: true });
    updateActiveLink();

    const cursorWave = document.querySelector(".cursor-wave");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMediaChange = (mediaQuery, listener) => {
        if (typeof mediaQuery.addEventListener === "function") {
            mediaQuery.addEventListener("change", listener);
        } else {
            mediaQuery.addListener(listener);
        }
    };
    const introVideo = document.querySelector(".hero-video");
    const heroSection = introVideo?.closest(".hero");
    if (introVideo && heroSection) {
        const syncIntroVideo = () => {
            const bounds = heroSection.getBoundingClientRect();
            if (document.hidden || prefersReducedMotion.matches || bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
                introVideo.pause();
                return;
            }
            const playback = introVideo.play();
            if (playback && typeof playback.catch === "function") {
                playback.catch((error) => {
                    if (error.name !== "AbortError") {
                        console.warn("The intro background video could not start playing.", error);
                    }
                });
            }
        };
        if ("IntersectionObserver" in window) {
            const introVideoObserver = new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) {
                    syncIntroVideo();
                } else {
                    introVideo.pause();
                }
            });
            introVideoObserver.observe(heroSection);
        } else {
            let playbackFrame = 0;
            const schedulePlaybackSync = () => {
                if (playbackFrame) return;
                playbackFrame = window.requestAnimationFrame(() => {
                    playbackFrame = 0;
                    syncIntroVideo();
                });
            };
            window.addEventListener("scroll", schedulePlaybackSync, { passive: true });
            window.addEventListener("resize", schedulePlaybackSync, { passive: true });
            syncIntroVideo();
        }
        introVideo.addEventListener("error", () => {
            console.error("The intro background video could not be loaded.", introVideo.currentSrc);
        });
        document.addEventListener("visibilitychange", syncIntroVideo);
        onMediaChange(prefersReducedMotion, syncIntroVideo);
    }
    const showCursorWave = window.matchMedia("(min-width: 901px) and (hover: hover) and (pointer: fine)").matches;
    if (cursorWave && showCursorWave && !prefersReducedMotion.matches) {
        let scrollFrame = 0;
        const updateWaveFromScroll = () => {
            scrollFrame = 0;
            const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
            const progress = scrollRange > 0 ? Math.min(Math.max(window.scrollY / scrollRange, 0), 1) : 0;
            cursorWave.style.setProperty("--wave-dash-offset", `${-80 - progress * 1500}px`);
            cursorWave.style.setProperty("--wave-intensity", `${.18 + progress * .82}`);
        };
        const scheduleWaveUpdate = () => {
            if (scrollFrame) return;
            scrollFrame = window.requestAnimationFrame(updateWaveFromScroll);
        };
        window.addEventListener("scroll", scheduleWaveUpdate, { passive: true });
        window.addEventListener("resize", scheduleWaveUpdate, { passive: true });
        updateWaveFromScroll();
        onMediaChange(prefersReducedMotion, (event) => {
            if (event.matches) {
                if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
                scrollFrame = 0;
            }
            updateWaveFromScroll();
        });
    }

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
        const revealItems = document.querySelectorAll(".section-heading, .project-card, .about-card, .contact-section > .eyebrow, .contact-section > h2, .contact-actions");
        document.body.classList.add("has-reveal");
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
        let revealFrame = 0;
        const revealPassedItems = () => {
            revealFrame = 0;
            revealItems.forEach((item) => {
                if (item.classList.contains("is-visible") || item.getBoundingClientRect().top >= window.innerHeight - 36) return;
                item.classList.add("is-visible");
                revealObserver.unobserve(item);
            });
        };
        const scheduleRevealCheck = () => {
            if (revealFrame) return;
            revealFrame = window.requestAnimationFrame(revealPassedItems);
        };

        revealItems.forEach((item, index) => {
            item.classList.add("reveal");
            item.style.setProperty("--reveal-delay", `${Math.min(index * 55, 330)}ms`);
            revealObserver.observe(item);
        });
        window.addEventListener("scroll", scheduleRevealCheck, { passive: true });
        scheduleRevealCheck();
    }

    const videoDialog = document.querySelector(".video-dialog");
    const videoStage = videoDialog?.querySelector(".video-dialog-stage");
    const videoTitle = videoDialog?.querySelector("#video-dialog-title");
    const videoStatus = videoDialog?.querySelector(".video-dialog-status");
    const closeButton = videoDialog?.querySelector(".video-dialog-close");
    let activeVideo;
    let activePoster;
    let idleTimer;

    if (videoDialog && videoStage && videoTitle && videoStatus && closeButton) {
        const closeVideo = () => {
            if (!activePoster) return;

            window.clearTimeout(idleTimer);
            videoDialog.classList.remove("is-idle");
            activeVideo?.pause();
            videoStage.replaceChildren();
            activeVideo = null;
            activePoster.focus();
            activePoster = null;
            videoStatus.textContent = "";
        };

        const revealVideo = () => {
            window.clearTimeout(idleTimer);
            videoDialog.classList.remove("is-idle");
            idleTimer = window.setTimeout(() => videoDialog.classList.add("is-idle"), 1800);
        };

        closeButton.addEventListener("click", () => videoDialog.close());
        videoDialog.addEventListener("close", closeVideo);
        videoDialog.addEventListener("keydown", (event) => {
            revealVideo();
            if (event.key === "Escape") {
                event.preventDefault();
                videoDialog.close();
            }
        });
        videoDialog.addEventListener("pointermove", revealVideo, { passive: true });
        videoDialog.addEventListener("pointerdown", revealVideo);
        videoDialog.addEventListener("touchstart", revealVideo, { passive: true });
        videoDialog.addEventListener("click", (event) => {
            if (event.target === videoDialog) videoDialog.close();
        });

        document.querySelectorAll(".video-frame").forEach((frame) => {
            const video = frame.querySelector("video");
            const source = video?.querySelector("source");
            const playButton = frame.querySelector(".video-poster");
            const previewGif = playButton?.querySelector(".video-preview-gif");
            const title = frame.closest(".project-card")?.querySelector("h3")?.textContent.trim();

            if (!video || !source || !playButton || !title) return;
            const playLabel = `Play ${title}`;
            let previewRequested = false;
            let previewLoaded = false;
            playButton.setAttribute("aria-label", playLabel);
            playButton.title = playLabel;

            const showGifPreview = () => {
                if (!previewGif || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
                previewRequested = true;
                if (previewLoaded) {
                    playButton.classList.add("is-previewing");
                    return;
                }
                if (previewGif.complete && previewGif.naturalWidth > 0) {
                    previewLoaded = true;
                    playButton.classList.add("is-previewing");
                    return;
                }
                if (previewGif.hasAttribute("src")) return;

                const previewSource = previewGif.dataset.src;
                if (!previewSource) return;
                previewGif.addEventListener("load", () => {
                    previewLoaded = true;
                    if (previewRequested) playButton.classList.add("is-previewing");
                }, { once: true });
                previewGif.addEventListener("error", () => {
                    previewRequested = false;
                    console.error(`Could not load project preview: ${previewSource}`);
                }, { once: true });
                previewGif.src = previewSource;
            };
            const hideGifPreview = () => {
                if (!previewGif || playButton.matches(":hover") || playButton.matches(":focus-visible")) return;
                previewRequested = false;
                playButton.classList.remove("is-previewing");
            };

            playButton.addEventListener("pointerenter", showGifPreview);
            playButton.addEventListener("pointerleave", hideGifPreview);
            playButton.addEventListener("focus", showGifPreview);
            playButton.addEventListener("blur", hideGifPreview);

            playButton.addEventListener("click", async () => {
                activePoster = playButton;
                videoTitle.textContent = title;

                if (window.location.protocol === "file:") {
                    videoStatus.textContent = "Browsers block MP4 playback when this page is opened as a file. Close this player and run npm start.";
                    videoStage.replaceChildren();
                    videoDialog.showModal();
                    revealVideo();
                    return;
                }

                const modalVideo = document.createElement("video");
                modalVideo.controls = true;
                modalVideo.playsInline = true;
                modalVideo.preload = "metadata";
                modalVideo.src = source.src;
                modalVideo.setAttribute("aria-label", `Video player for ${title}`);
                activeVideo = modalVideo;
                videoStatus.textContent = "Loading video...";
                videoStage.replaceChildren(modalVideo);
                videoDialog.showModal();
                revealVideo();

                modalVideo.addEventListener("playing", () => {
                    if (activeVideo === modalVideo) videoStatus.textContent = "";
                });

                const showMediaError = () => {
                    if (activeVideo !== modalVideo || !videoDialog.open) return;

                    const errorCode = modalVideo.error?.code;
                    if (errorCode === MediaError.MEDIA_ERR_NETWORK) {
                        videoStatus.textContent = "The video could not load. Check your connection and try again.";
                    } else if (errorCode === MediaError.MEDIA_ERR_DECODE) {
                        videoStatus.textContent = "The video file could not be decoded. Check the MP4 file.";
                    } else {
                        videoStatus.textContent = "This MP4 could not be opened. Check the file and its video codec.";
                    }
                };
                modalVideo.addEventListener("canplay", () => {
                    if (activeVideo === modalVideo) videoStatus.textContent = "";
                }, { once: true });
                modalVideo.addEventListener("error", showMediaError, { once: true });

                try {
                    await modalVideo.play();
                } catch (error) {
                    if (activeVideo !== modalVideo || !videoDialog.open || error.name === "AbortError") return;
                    if (error.name === "NotAllowedError") {
                        videoStatus.textContent = "Press play on the video controls to start playback.";
                    } else {
                        showMediaError();
                    }
                }
            });
        });
    }
});
