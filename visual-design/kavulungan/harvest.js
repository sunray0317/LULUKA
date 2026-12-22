const choices = document.querySelectorAll('.select-crop button');
const crops = document.querySelectorAll('.stage .crop');

function selectCrop(index) {
  choices.forEach((choice, i) => {
    choice.setAttribute('aria-pressed', String(i === index));
    crops[i].hidden = i !== index;
  });
}

choices.forEach((button, index) => {
  button.addEventListener('click', () => selectCrop(index));
  button.addEventListener('keydown', event => {
    const last = choices.length - 1;
    const destination = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last
    }[event.key];
    if (destination === undefined) return;
    event.preventDefault();
    choices[destination].focus({ preventScroll: true });
    selectCrop(destination);
  });
});
