document.addEventListener('DOMContentLoaded', () => {
    const roleSelect = document.querySelector('select[name="role"]');
    const pwzGroup = document.getElementById('pwz-group');
    const pwzInput = document.querySelector('input[name="pwz_number"]');

    if (roleSelect && pwzGroup && pwzInput) {
        const togglePwz = () => {
            const isVet = roleSelect.value === 'vet';
            pwzGroup.classList.toggle('is-hidden', !isVet);
            pwzInput.required = isVet;
            if (!isVet) {
                pwzInput.value = '';
            }
        };
        togglePwz();
        roleSelect.addEventListener('change', togglePwz);
    }

    const speciesSelect = document.querySelector('select[name="species"]');
    const otherGroup = document.getElementById('species-other-group');
    const otherInput = document.querySelector('input[name="species_other"]');

    if (speciesSelect && otherGroup && otherInput) {
        const toggleOtherSpecies = () => {
            const isOther = speciesSelect.value === 'Inne';
            otherGroup.classList.toggle('is-hidden', !isOther);
            otherInput.required = isOther;
            if (!isOther) {
                otherInput.value = '';
            }
        };
        toggleOtherSpecies();
        speciesSelect.addEventListener('change', toggleOtherSpecies);
    }

    document.querySelectorAll('[data-positive-decimal]').forEach((input) => {
        input.addEventListener('keydown', (event) => {
            if (['e', 'E', '+', '-'].includes(event.key)) {
                event.preventDefault();
            }
        });
        input.addEventListener('paste', (event) => {
            const text = (event.clipboardData || window.clipboardData).getData('text');
            if (!/^\d*([.,]\d*)?$/.test(text.trim())) {
                event.preventDefault();
            }
        });
    });

    document.querySelectorAll('[data-digits-only]').forEach((input) => {
        input.addEventListener('input', () => {
            input.value = input.value.replace(/\D/g, '');
        });
    });

    document.querySelectorAll('[data-copy]').forEach((button) => {
        button.addEventListener('click', async () => {
            const value = button.dataset.copy;
            const originalText = button.textContent;
            try {
                await navigator.clipboard.writeText(value);
            } catch {
                const temp = document.createElement('textarea');
                temp.value = value;
                temp.style.position = 'fixed';
                temp.style.opacity = '0';
                document.body.appendChild(temp);
                temp.select();
                document.execCommand('copy');
                document.body.removeChild(temp);
            }
            button.textContent = 'Skopiowano!';
            button.classList.add('is-copied');
            window.setTimeout(() => {
                button.textContent = originalText;
                button.classList.remove('is-copied');
            }, 1800);
        });
    });

    document.querySelectorAll('form[data-confirm]').forEach((form) => {
        form.addEventListener('submit', (event) => {
            if (!window.confirm(form.dataset.confirm)) {
                event.preventDefault();
            }
        });
    });

    document.querySelectorAll('[data-dismiss-alert]').forEach((button) => {
        button.addEventListener('click', () => {
            const alertBox = button.closest('.alert');
            if (alertBox) {
                alertBox.remove();
            }
        });
    });
});