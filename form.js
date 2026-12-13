const form = document.querySelector("#basvuru");
const ileti = document.querySelector("#basvuru-ileti");

if (form && ileti) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    ileti.textContent = "Başvurunuz alındı.";
    form.reset();
  });
}