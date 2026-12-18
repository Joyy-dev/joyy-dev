// joyy_dev - Contact Page Interactivity & Feedback
(() => {
  const initContact = () => {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    const copyEmailBtn = document.getElementById('copyEmailBtn');

    if (copyEmailBtn) {
      let resetTimer;
      copyEmailBtn.addEventListener('click', async () => {
        const email = copyEmailBtn.getAttribute('data-email') || 'oderindejoytemmyteeh@gmail.com';
        let copied = false;

        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(email);
            copied = true;
          } catch {
            copied = false;
          }
        }

        if (!copied) {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          tempInput.setAttribute('readonly', '');
          tempInput.style.position = 'absolute';
          tempInput.style.left = '-9999px';
          document.body.appendChild(tempInput);
          tempInput.select();
          try {
            copied = document.execCommand('copy');
          } catch {
            copied = false;
          }
          document.body.removeChild(tempInput);
        }

        if (copied) {
          clearTimeout(resetTimer);
          copyEmailBtn.textContent = 'Copied!';
          copyEmailBtn.classList.add('is-copied');
          resetTimer = setTimeout(() => {
            copyEmailBtn.textContent = 'Copy';
            copyEmailBtn.classList.remove('is-copied');
          }, 2500);
        }
      });
    }

    if (contactForm) {
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const submitLabel = submitBtn?.querySelector('span');
      const defaultSubmitText = submitLabel?.textContent || 'Send message';

      const setFormFeedback = (message, type) => {
        if (!formMessage) return;
        formMessage.textContent = message;
        formMessage.classList.remove('is-success', 'is-error');
        if (type) {
          formMessage.classList.add(type);
        }
        formMessage.classList.add('show');
      };

      contactForm.addEventListener('input', () => {
        if (formMessage?.classList.contains('show')) {
          formMessage.classList.remove('show', 'is-success', 'is-error');
        }
      });

      contactForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;

        const endpoint = contactForm.getAttribute('action') || 'https://api.web3forms.com/submit';
        const formData = new FormData(contactForm);

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.setAttribute('aria-busy', 'true');
        }
        if (submitLabel) {
          submitLabel.textContent = 'Sending…';
        }
        if (formMessage) {
          formMessage.classList.remove('show', 'is-success', 'is-error');
        }

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            body: formData,
            headers: {
              Accept: 'application/json',
            },
          });

          const result = await response.json().catch(() => ({}));

          if (response.ok && result.success) {
            setFormFeedback(
              'Thanks for reaching out! Your message has been sent—I’ll get back to you soon.',
              'is-success'
            );
            contactForm.reset();
          } else {
            setFormFeedback(
              result.message ||
                'Something went wrong while sending your message. Please try again or email oderindejoytemmyteeh@gmail.com directly.',
              'is-error'
            );
          }
        } catch {
          setFormFeedback(
            'Unable to send right now. Please check your connection or email oderindejoytemmyteeh@gmail.com directly.',
            'is-error'
          );
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.removeAttribute('aria-busy');
          }
          if (submitLabel) {
            submitLabel.textContent = defaultSubmitText;
          }
        }
      });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContact);
  } else {
    initContact();
  }
})();
