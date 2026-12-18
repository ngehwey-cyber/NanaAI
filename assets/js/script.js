
/* =====================================================
   NANAAI — MAIN JAVASCRIPT
   Clean Version 2.0
===================================================== */


/* =====================================================
   1. APP DATA & STORAGE
===================================================== */

const NanaAI = {

    storageKey: "nanaai_data",

    data: {
        profile: {
            displayName: "Your Name",
            username: "Username",
            bio: "Your profile description.",
            avatar: "",
            cover: "",
            themeColor: "#34465e",
            instagram: "",
            tiktok: "",
            website: ""
        },

        characters: [],
        chats: [],
        activities: [],
        personas: [],
        favorites: [],
        following: [],
        followers: []
    },

    currentPage: "discoverPage",
    discoverTab: "characters",
    discoverSort: "popular",
    profileTab: "characters",
    creatorStep: 1

};


/* =====================================================
   2. STORAGE FUNCTIONS
===================================================== */

function loadData() {

    try {

        const saved = localStorage.getItem(NanaAI.storageKey);

        if (saved) {

            const parsed = JSON.parse(saved);

            NanaAI.data = {
                ...NanaAI.data,
                ...parsed,
                profile: {
                    ...NanaAI.data.profile,
                    ...(parsed.profile || {})
                }
            };

        }

    } catch (error) {

        console.error("NanaAI load error:", error);

        showToast("Unable to load saved data.");

    }

    // Make sure all collections are arrays

    [
        "characters",
        "chats",
        "activities",
        "personas",
        "favorites",
        "following",
        "followers"
    ].forEach(key => {

        if (!Array.isArray(NanaAI.data[key])) {
            NanaAI.data[key] = [];
        }

    });

    renderProfile();

}


function saveData() {

    localStorage.setItem(
        NanaAI.storageKey,
        JSON.stringify(NanaAI.data)
    );

}


function getProfileData() {

    return NanaAI.data.profile;

}



/* =====================================================
   3. GENERAL HELPERS
===================================================== */

function getElement(id) {

    return document.getElementById(id);

}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];

    });

}


function emptyState(icon, title, description) {

    return `
        <div class="empty-state">

            <i class="fa-solid ${icon}"></i>

            <h3>${escapeHTML(title)}</h3>

            <p>${escapeHTML(description)}</p>

        </div>
    `;

}



/* =====================================================
   4. TOAST NOTIFICATIONS
===================================================== */

let toastTimer = null;

function showToast(message) {

    let toast = getElement("nanaToast");

    if (!toast) {

        toast = document.createElement("div");

        toast.id = "nanaToast";

        document.body.appendChild(toast);

    }

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}



/* =====================================================
   5. PAGE NAVIGATION
===================================================== */

function navigateTo(pageId) {

    const target = getElement(pageId);

    if (!target) return;

    document.querySelectorAll(".page").forEach(page => {

        page.classList.remove("active");

    });

    target.classList.add("active");

    NanaAI.currentPage = pageId;

    document.querySelectorAll(".nav-item").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );

    });

}


function initializeNavigation() {

    document.querySelectorAll(".nav-item").forEach(button => {

        button.addEventListener("click", () => {

            const page = button.dataset.page;

            if (page) {
                navigateTo(page);
            }

        });

    });

}



/* =====================================================
   6. DISCOVER TABS & SORTING
===================================================== */

function initializeDiscoverTabs() {

    document.querySelectorAll(".discover-tab").forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".discover-tab").forEach(tab => {
                tab.classList.remove("active");
            });

            button.classList.add("active");

            NanaAI.discoverTab = button.dataset.discover;

            renderDiscover();

        });

    });


    document.querySelectorAll(".sort-button").forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".sort-button").forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            NanaAI.discoverSort = button.dataset.sort;

            renderDiscover();

        });

    });


    const search = getElement("discoverSearch");

    search?.addEventListener("input", renderDiscover);

}


function renderDiscover() {

    const container = getElement("discoverCharacters");

    if (!container) return;

    const keyword = (
        getElement("discoverSearch")?.value || ""
    ).toLowerCase().trim();


    if (NanaAI.discoverTab === "creators") {

        container.innerHTML = emptyState(
            "fa-users",
            "No creators yet",
            "Creators you discover will appear here."
        );

        return;

    }


    let characters = NanaAI.data.characters.filter(character => {

        const text = [

            character.name || "",
            character.description || "",
            ...(character.hashtags || [])

        ].join(" ").toLowerCase();

        return text.includes(keyword);

    });


    if (characters.length === 0) {

        container.innerHTML = emptyState(
            "fa-compass",
            "Nothing here yet",
            "Characters will appear here when available."
        );

        return;

    }


    // Character cards will be rendered here
    // when the character publishing system is added.

    container.innerHTML = "";

}



/* =====================================================
   7. PROFILE TABS
===================================================== */

function initializeProfileTabs() {

    document.querySelectorAll(".profile-tab").forEach(button => {

        button.addEventListener("click", () => {

            document.querySelectorAll(".profile-tab").forEach(tab => {
                tab.classList.remove("active");
            });

            button.classList.add("active");

            NanaAI.profileTab = button.dataset.profile;

            renderProfileContent();

        });

    });


    getElement("profileSearch")?.addEventListener(
        "input",
        renderProfileContent
    );

}


function renderProfileContent() {

    const container = getElement("profileContent");

    if (!container) return;

    const tab = NanaAI.profileTab;

    let items = NanaAI.data[tab] || [];

    const keyword = (
        getElement("profileSearch")?.value || ""
    ).toLowerCase().trim();


    items = items.filter(item => {

        return (item.name || "")
            .toLowerCase()
            .includes(keyword);

    });


    if (items.length === 0) {

        const messages = {

            characters: "Your created characters will appear here.",

            personas: "Your personas will appear here.",

            favorites: "Your favorite characters will appear here."

        };

        container.innerHTML = emptyState(
            "fa-folder-open",
            "Nothing here yet",
            messages[tab] || "Nothing to show yet."
        );

        return;

    }


    // Profile cards will be rendered here later.

    container.innerHTML = "";

}



/* =====================================================
   8. PROFILE DISPLAY
===================================================== */

function renderProfile() {

    const p = getProfileData();

    const username = getElement("profileUsername");
    const displayName = getElement("profileDisplayName");
    const bio = getElement("profileBio");
    const avatar = getElement("profileAvatar");
    const banner = getElement("profileBanner");


    if (username) {
        username.textContent = "@" + p.username;
    }

    if (displayName) {
        displayName.textContent = p.displayName;
    }

    if (bio) {
        bio.innerHTML = p.bio || "";
    }


    // Profile picture

    if (avatar) {

        avatar.innerHTML = p.avatar
            ? `<img src="${p.avatar}" alt="Profile">`
            : `<i class="fa-solid fa-user"></i>`;

    }


    // Profile banner

    if (banner) {

        banner.style.backgroundImage = p.cover
            ? `url("${p.cover}")`
            : "linear-gradient(135deg, #293d59, #566d8c)";

    }


    // Profile theme

    const profileHeader = document.querySelector(".profile-header");

    if (profileHeader) {

        profileHeader.style.setProperty(
            "--card-bg",
            p.themeColor || "#34465e"
        );

    }


    // Followers and following

    const following = getElement("followingCount");
    const followers = getElement("followersCount");

    if (following) {
        following.textContent = NanaAI.data.following.length;
    }

    if (followers) {
        followers.textContent = NanaAI.data.followers.length;
    }


    // Social links

    const linksContainer = getElement("profileLinks");

    if (linksContainer) {

        const links = [

            {
                name: "Instagram",
                value: p.instagram,
                icon: "fa-instagram"
            },

            {
                name: "TikTok",
                value: p.tiktok,
                icon: "fa-tiktok"
            },

            {
                name: "Website",
                value: p.website,
                icon: "fa-globe"
            }

        ];

        linksContainer.innerHTML = links
            .filter(link => link.value)
            .map(link => {

                let url = link.value.trim();

                if (!/^https?:\/\//i.test(url)) {
                    url = "https://" + url;
                }

                return `
                    <a href="${escapeHTML(url)}"
                       target="_blank"
                       rel="noopener noreferrer">

                        <i class="fa-brands ${link.icon}"></i>
                        ${link.name}

                    </a>
                `;

            }).join("");

    }


    renderProfileContent();

}



/* =====================================================
   9. PROFILE IMAGE COMPRESSION
===================================================== */

function compressImage(file, callback, maxSize = 900) {

    if (!file || !file.type.startsWith("image/")) {

        showToast("Please select a valid image.");

        return;

    }

    const reader = new FileReader();

    reader.onload = () => {

        const image = new Image();

        image.onload = () => {

            let width = image.width;
            let height = image.height;

            const scale = Math.min(
                1,
                maxSize / Math.max(width, height)
            );

            width = Math.round(width * scale);
            height = Math.round(height * scale);

            const canvas = document.createElement("canvas");

            canvas.width = width;
            canvas.height = height;

            const context = canvas.getContext("2d");

            context.drawImage(
                image,
                0,
                0,
                width,
                height
            );

            callback(
                canvas.toDataURL("image/jpeg", 0.75)
            );

        };

        image.onerror = () => {
            showToast("Unable to read this image.");
        };

        image.src = reader.result;

    };

    reader.onerror = () => {
        showToast("Unable to load this file.");
    };

    reader.readAsDataURL(file);

}



/* =====================================================
   10. PROFILE EDITOR
===================================================== */

let profileImageDraft = "";
let profileCoverDraft = "";

function createProfileEditor() {

    if (getElement("profileEditor")) return;

    const editor = document.createElement("div");

    editor.id = "profileEditor";
    editor.className = "profile-editor hidden";

    editor.innerHTML = `

        <div class="profile-editor-inner">

            <div class="profile-editor-top">
                <h2>✦ Edit Profile</h2>
                <button id="closeProfileEditor" type="button">✕</button>
            </div>

            <h3>Profile Appearance</h3>

            <label>Profile Picture</label>
            <img id="editAvatarPreview"
                 class="editor-preview-avatar"
                 alt="Profile preview">

            <input type="file"
                   id="editAvatarInput"
                   accept="image/*">

            <label>Profile Cover</label>
            <div id="editCoverPreview"
                 class="editor-preview-cover">
            </div>

            <input type="file"
                   id="editCoverInput"
                   accept="image/*">

            <label>Display Name</label>
            <input id="editDisplayName"
                   placeholder="Your name"
                   maxlength="40">

            <label>Username</label>
            <input id="editUsername"
                   placeholder="Your username"
                   maxlength="30">

            <label>Profile Bio</label>

            <div class="editor-toolbar">

                <button type="button" data-profile-command="bold"><b>B</b></button>
                <button type="button" data-profile-command="italic"><i>I</i></button>
                <button type="button" data-profile-command="underline"><u>U</u></button>
                <button type="button" data-profile-command="justifyLeft">☰</button>
                <button type="button" data-profile-command="justifyCenter">≡</button>
                <button type="button" data-profile-command="justifyRight">☷</button>
                <button type="button" id="profileAddPhoto">＋ Photo</button>
                <button type="button" id="profileAddLink">＋ Link</button>
                <button type="button" id="profileAddDivider">＋ Line</button>

            </div>

            <input type="file"
                   id="profileBioImage"
                   accept="image/*"
                   hidden>

            <div id="editProfileBio"
                 contenteditable="true"
                 data-placeholder="Write something about yourself...">
            </div>

            <label>Instagram</label>
            <input id="editInstagram"
                   placeholder="Instagram URL or username">

            <label>TikTok</label>
            <input id="editTiktok"
                   placeholder="TikTok URL or username">

            <label>Website</label>
            <input id="editWebsite"
                   placeholder="Your website">

            <label>Profile Theme Color</label>
            <input type="color"
                   id="editThemeColor"
                   value="#34465e">

            <div class="profile-editor-actions">

                <button type="button" id="cancelProfileEdit">
                    Cancel
                </button>

                <button type="button"
                        class="editor-save"
                        id="saveProfileEdit">
                    Save Changes
                </button>

            </div>

        </div>

    `;

    document.body.appendChild(editor);

    connectProfileEditor();

}


function updateEditorPreviews() {

    const avatar = getElement("editAvatarPreview");
    const cover = getElement("editCoverPreview");

    if (avatar) {

        if (profileImageDraft) {
            avatar.src = profileImageDraft;
        } else {
            avatar.removeAttribute("src");
        }

    }

    if (cover) {

        cover.style.backgroundImage = profileCoverDraft
            ? `url("${profileCoverDraft}")`
            : "none";

    }

}


function openProfileEditor() {

    createProfileEditor();

    const p = getProfileData();

    profileImageDraft = p.avatar || "";
    profileCoverDraft = p.cover || "";

    getElement("profileEditor").classList.remove("hidden");

    getElement("editDisplayName").value = p.displayName || "";
    getElement("editUsername").value = p.username || "";
    getElement("editProfileBio").innerHTML = p.bio || "";
    getElement("editThemeColor").value = p.themeColor || "#34465e";
    getElement("editInstagram").value = p.instagram || "";
    getElement("editTiktok").value = p.tiktok || "";
    getElement("editWebsite").value = p.website || "";

    updateEditorPreviews();

}


function closeProfileEditor() {

    getElement("profileEditor")?.classList.add("hidden");

}


function connectProfileEditor() {

    getElement("closeProfileEditor").addEventListener(
        "click",
        closeProfileEditor
    );

    getElement("cancelProfileEdit").addEventListener(
        "click",
        closeProfileEditor
    );


    // AVATAR

    getElement("editAvatarInput").addEventListener("change", event => {

        compressImage(event.target.files[0], result => {

            profileImageDraft = result;
            updateEditorPreviews();

        });

        event.target.value = "";

    });


    // COVER

    getElement("editCoverInput").addEventListener("change", event => {

        compressImage(event.target.files[0], result => {

            profileCoverDraft = result;
            updateEditorPreviews();

        }, 1200);

        event.target.value = "";

    });


    // BIO FORMATTING

    document.querySelectorAll("[data-profile-command]").forEach(button => {

        button.addEventListener("mousedown", event => {
            event.preventDefault();
        });

        button.addEventListener("click", () => {

            getElement("editProfileBio").focus();

            document.execCommand(
                button.dataset.profileCommand,
                false,
                null
            );

        });

    });


    // BIO PHOTO

    getElement("profileAddPhoto").addEventListener("click", () => {

        getElement("profileBioImage").click();

    });


    getElement("profileBioImage").addEventListener("change", event => {

        const file = event.target.files[0];

        if (!file) return;

        compressImage(file, result => {

            const bio = getElement("editProfileBio");

            bio.focus();

            const image = document.createElement("img");

            image.src = result;
            image.alt = "Bio photo";

            bio.appendChild(image);

        });

        event.target.value = "";

    });


    // BIO LINK

    getElement("profileAddLink").addEventListener("click", () => {

        const url = prompt("Enter a website URL:");

        if (!url) return;

        if (!/^https?:\/\//i.test(url)) {

            showToast("Please enter a valid URL.");
            return;

        }

        getElement("editProfileBio").focus();

        document.execCommand("createLink", false, url);

    });


    // BIO DIVIDER

    getElement("profileAddDivider").addEventListener("click", () => {

        getElement("editProfileBio").focus();

        document.execCommand(
            "insertHTML",
            false,
            "<hr><p></p>"
        );

    });


    // SAVE PROFILE

    getElement("saveProfileEdit").addEventListener("click", () => {

        const p = getProfileData();

        p.displayName =
            getElement("editDisplayName").value.trim() || "Your Name";

        p.username =
            getElement("editUsername").value
                .trim()
                .replace(/^@/, "") || "Username";

        p.bio = getElement("editProfileBio").innerHTML;

        p.avatar = profileImageDraft;
        p.cover = profileCoverDraft;

        p.themeColor = getElement("editThemeColor").value;

        p.instagram = getElement("editInstagram").value.trim();
        p.tiktok = getElement("editTiktok").value.trim();
        p.website = getElement("editWebsite").value.trim();

        try {

            saveData();
            renderProfile();
            closeProfileEditor();

            showToast("Profile updated!");

        } catch (error) {

            console.error(error);

            showToast("Storage full. Try smaller images.");

        }

    });

}


function initializeProfileEditor() {

    getElement("editProfileBtn")?.addEventListener(
        "click",
        openProfileEditor
    );

}



/* =====================================================
   11. SHARE PROFILE
===================================================== */

function initializeShareProfile() {

    getElement("shareProfileBtn")?.addEventListener(
        "click",
        async () => {

            const p = getProfileData();

            const profileText =
                "Check out my NanaAI profile: @" + p.username;

            try {

                if (navigator.share) {

                    await navigator.share({
                        title: "NanaAI Profile",
                        text: profileText
                    });

                } else if (navigator.clipboard) {

                    await navigator.clipboard.writeText(profileText);

                    showToast("Profile copied!");

                } else {

                    showToast("Sharing is unavailable.");

                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    console.error(error);
                }

            }

        }
    );

}



/* =====================================================
   12. CHARACTER CREATOR OPEN & CLOSE
===================================================== */

function openCreator() {

    const overlay = getElement("creatorOverlay");

    if (!overlay) return;

    overlay.classList.remove("hidden");
    overlay.classList.add("active");

    showCreatorStep(1);

}


function closeCreator() {

    const overlay = getElement("creatorOverlay");

    if (!overlay) return;

    overlay.classList.remove("active");
    overlay.classList.add("hidden");

}


function initializeCreator() {

    getElement("createCharacterBtn")?.addEventListener(
        "click",
        openCreator
    );

    getElement("closeCreator")?.addEventListener(
        "click",
        closeCreator
    );


    document.querySelectorAll(".creator-next").forEach(button => {

        button.addEventListener("click", () => {

            const next = Number(button.dataset.next);

            if (next >= 1 && next <= 6) {
                showCreatorStep(next);
            }

        });

    });


    document.querySelectorAll(".creator-back").forEach(button => {

        button.addEventListener("click", () => {

            const back = Number(button.dataset.back);

            if (back >= 1 && back <= 6) {
                showCreatorStep(back);
            }

        });

    });

}


function showCreatorStep(step) {

    if (step < 1 || step > 6) return;

    NanaAI.creatorStep = step;

    document.querySelectorAll(".creator-step").forEach(item => {

        item.classList.toggle(
            "active",
            Number(item.dataset.step) === step
        );

    });


    const progress = getElement("creatorProgress");

    if (progress) {

        progress.style.width =
            (step / 6 * 100) + "%";

    }


    const overlay = getElement("creatorOverlay");

    if (overlay) {
        overlay.scrollTop = 0;
    }

}



/* =====================================================
   13. CHARACTER COVER PREVIEW
===================================================== */

function initializeCharacterCover() {

    const input = getElement("characterCover");

    if (!input) return;

    input.addEventListener("change", event => {

        const file = event.target.files[0];

        if (!file) return;

        compressImage(file, result => {

            const preview = getElement("coverPreview");

            if (preview) {

                preview.src = result;
                preview.style.display = "block";

            }

        }, 1200);

    });

}



/* =====================================================
   14. CHARACTER BIO EDITOR
===================================================== */

function initializeCharacterBio() {

    const bioEditor = getElement("characterBio");

    if (!bioEditor) return;

    let savedBioRange = null;


    function saveBioSelection() {

        const selection = window.getSelection();

        if (
            selection &&
            selection.rangeCount > 0 &&
            bioEditor.contains(selection.anchorNode)
        ) {

            savedBioRange =
                selection.getRangeAt(0).cloneRange();

        }

    }


    function restoreBioSelection() {

        bioEditor.focus();

        if (!savedBioRange) return;

        const selection = window.getSelection();

        selection.removeAllRanges();
        selection.addRange(savedBioRange);

    }


    bioEditor.addEventListener("keyup", saveBioSelection);
    bioEditor.addEventListener("mouseup", saveBioSelection);
    bioEditor.addEventListener("input", saveBioSelection);


    // TEXT FORMATTING

    document.querySelectorAll("[data-bio-command]").forEach(button => {

        button.addEventListener("mousedown", event => {
            event.preventDefault();
        });

        button.addEventListener("click", () => {

            restoreBioSelection();

            document.execCommand(
                button.dataset.bioCommand,
                false,
                null
            );

            saveBioSelection();

        });

    });


    // FONT TYPE

    getElement("bioFont")?.addEventListener("change", event => {

        restoreBioSelection();

        document.execCommand(
            "fontName",
            false,
            event.target.value
        );

        saveBioSelection();

    });


    // FONT SIZE

    getElement("bioSize")?.addEventListener("change", event => {

        restoreBioSelection();

        document.execCommand(
            "fontSize",
            false,
            event.target.value
        );

        saveBioSelection();

    });


    // TEXT COLOR

    getElement("bioColor")?.addEventListener("input", event => {

        restoreBioSelection();

        document.execCommand(
            "foreColor",
            false,
            event.target.value
        );

        saveBioSelection();

    });


    // ADD PHOTO

    const imageButton = getElement("bioImageBtn");
    const imageInput = getElement("bioImageInput");

    imageButton?.addEventListener("mousedown", event => {

        event.preventDefault();
        saveBioSelection();

    });

    imageButton?.addEventListener("click", () => {

        imageInput?.click();

    });


    imageInput?.addEventListener("change", event => {

        const file = event.target.files[0];

        if (!file) return;

        compressImage(file, result => {

            restoreBioSelection();

            const image = document.createElement("img");

            image.src = result;
            image.alt = "Character bio image";

            if (
                savedBioRange &&
                bioEditor.contains(savedBioRange.startContainer)
            ) {

                savedBioRange.deleteContents();
                savedBioRange.insertNode(image);

                savedBioRange.setStartAfter(image);
                savedBioRange.collapse(true);

                const selection = window.getSelection();

                selection.removeAllRanges();
                selection.addRange(savedBioRange);

            } else {

                bioEditor.appendChild(image);

            }

            bioEditor.focus();
            saveBioSelection();

        });

        event.target.value = "";

    });


    // ADD QUOTE

    const quoteButton = getElement("bioQuoteBtn");

    quoteButton?.addEventListener("mousedown", event => {

        event.preventDefault();
        saveBioSelection();

    });

    quoteButton?.addEventListener("click", () => {

        restoreBioSelection();

        document.execCommand(
            "insertHTML",
            false,
            "<blockquote>Write your beautiful quote here...</blockquote><p></p>"
        );

        saveBioSelection();

    });


    // ADD DIVIDER

    const dividerButton = getElement("bioDividerBtn");

    dividerButton?.addEventListener("mousedown", event => {

        event.preventDefault();
        saveBioSelection();

    });

    dividerButton?.addEventListener("click", () => {

        restoreBioSelection();

        document.execCommand(
            "insertHTML",
            false,
            "<hr><p></p>"
        );

        saveBioSelection();

    });

}



/* =====================================================
   15. TOP & PROFILE MENUS
===================================================== */

function initializeMenus() {

    getElement("topMenuBtn")?.addEventListener("click", () => {

        showToast("NanaAI Menu");

    });


    getElement("profileMenuBtn")?.addEventListener("click", () => {

        showToast("Profile settings will be added later.");

    });


    getElement("searchFilterBtn")?.addEventListener("click", () => {

        showToast("Search filters will be added later.");

    });


    getElement("notificationSettingsBtn")?.addEventListener("click", () => {

        showToast("Notification settings will be added later.");

    });

}



/* =====================================================
   16. INITIALIZE NANAAI
===================================================== */

function initializeNanaAI() {

    loadData();

    initializeNavigation();

    initializeDiscoverTabs();

    initializeProfileTabs();

    initializeProfileEditor();

    initializeShareProfile();

    initializeCreator();

    initializeCharacterCover();

    initializeCharacterBio();

    initializeMenus();

    renderDiscover();

    renderProfile();

    navigateTo("discoverPage");

    console.log("✦ NanaAI successfully initialized!");

}


document.addEventListener(
    "DOMContentLoaded",
    initializeNanaAI
);


/* =====================================================
   END OF NANAAI SCRIPT
===================================================== */
