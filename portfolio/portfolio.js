const dialog = document.querySelector("dialog");
const filters = document.querySelector("#filters");
const works = document.querySelector("#works");
const template = document.querySelector("#card");
const photo = document.querySelector("#photo");
let currentWork;
let imageIndex;

function showImage(index) {
    const { title, images } = currentWork;
    imageIndex = (index + images.length) % images.length;
    photo.alt = `${title}（${imageIndex + 1}枚目）`;
    photo.src = "images/" + images[imageIndex];
    document.querySelector("#original").href = photo.src;
    document.querySelector("#position").textContent = `${imageIndex + 1} / ${images.length}`;
}

function showDescription(text) {
    const description = document.querySelector("#description");
    description.replaceChildren();
    for (const part of text.split(/(https?:\/\/[^\s<>"「」。、]+)/g)) {
        if (!/^https?:\/\//.test(part)) {
            description.append(part);
            continue;
        }
        const link = document.createElement("a");
        link.href = part;
        link.textContent = part;
        link.target = "_blank";
        link.rel = "noopener";
        description.append(link);
    }
}

function openWork(work) {
    currentWork = work;
    document.querySelector("#title").textContent = work.title;
    showDescription(work.description || "");
    document.querySelector("#controls").hidden = work.images.length < 2;
    showImage(0);
    dialog.showModal();
    dialog.scrollTop = 0;
}

document.querySelector("#previous").onclick = () => showImage(imageIndex - 1);
document.querySelector("#next").onclick = () => showImage(imageIndex + 1);
document.querySelector("#close").onclick = () => dialog.close();
dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
});
dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showImage(imageIndex - 1);
    if (event.key === "ArrowRight") showImage(imageIndex + 1);
});

function createCard(work) {
    const card = template.content.firstElementChild.cloneNode(true);
    card.querySelector("img").src = "images/" + work.images[0];
    card.querySelector(".title").textContent = work.title;
    const badge = card.querySelector(".badge");
    badge.hidden = work.images.length < 2;
    badge.querySelector("span").textContent = work.images.length;
    badge.setAttribute("aria-label", `画像${work.images.length}枚`);
    card.onclick = () => openWork(work);
    return card;
}

function render(entries) {
    const categories = new Set(entries.map(work => work.category).filter(Boolean));
    // 優先作品を先頭にし、同じ優先度の中ではJSONの順番を保つ
    entries.sort((a, b) => Number(b.priority === true) - Number(a.priority === true));
    const cards = entries.map(createCard);
    for (const category of [null, ...categories]) {
        const button = document.createElement("button");
        button.textContent = category || "すべて";
        button.onclick = () => {
            for (const filter of filters.children) {
                filter.setAttribute("aria-pressed", filter === button);
            }
            const visible = cards.filter((card, i) => !category || entries[i].category === category);
            works.replaceChildren(...visible);
            document.querySelector("#count").textContent = visible.length + (visible.length === 1 ? " work" : " works");
        };
        filters.append(button);
    }
    filters.firstElementChild.click();
}

async function loadWorks() {
    try {
        const response = await fetch("works.json");
        if (!response.ok) throw new Error(response.statusText);
        const entries = await response.json();
        render(entries.filter(work => work?.title && Array.isArray(work.images) && work.images.length));
    } catch (error) {
        console.error(error);
        works.textContent = "作品を読み込めませんでした。";
    }
}

loadWorks();
