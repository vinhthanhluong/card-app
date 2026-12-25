gsap.registerPlugin(ScrollTrigger);

if (document.querySelector("#trackSVG")) {

let svg = document.querySelector("#trackSVG");
let path = svg.querySelector("path");

const pathLength = path.getTotalLength();

gsap.set(path, { strokeDasharray: pathLength });


gsap.fromTo(
    path,
    {
        strokeDashoffset: pathLength,
    },
    {
        strokeDashoffset: 0,
        duration: 10,
        ease: "none",
        scrollTrigger: {
            trigger: ".svg-container",
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
        }
    }
)
}

// Album mở ra / album-bg ẩn đi / ảnh tải xong làm đổi chiều cao trang:
// tính lại vị trí ScrollTrigger để đường SVG (và timeline) chạy đúng theo cuộn.
(function () {
    let t;
    const refresh = () => {
        clearTimeout(t);
        t = setTimeout(() => ScrollTrigger.refresh(), 350);
    };
    const mo = new MutationObserver(refresh);
    document.querySelectorAll(".album, .album-bg").forEach((el) =>
        mo.observe(el, { attributes: true, attributeFilter: ["class", "style"] })
    );
    document.querySelectorAll(".album img").forEach((img) => {
        if (!img.complete) img.addEventListener("load", refresh, { once: true });
    });
})();
