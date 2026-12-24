// joyy_dev - Projects Filter & Project Details Dialog
document.addEventListener('DOMContentLoaded', () => {
  const projectData = {
    localfixers: {
      title: 'LocalFixers',
      category: 'Services marketplace',
      description:
        'A Flutter service-booking application focused on the customer flow for discovering local services and moving toward a booking. The repository link below points to the project source.',
      stack: ['Flutter', 'Provider', 'Firebase'],
      url: 'https://github.com/Joyy-dev/localfixers',
      caseStudyUrl: 'localfixers.html',
      demoUrl: '' // Add live demo URL when deployed
    },
    workout: {
      title: 'Workout Tracker',
      category: 'Health & fitness',
      description:
        'A Flutter fitness app featuring Firebase Authentication, Cloud Firestore profiles, guided workouts with a live session timer, fl_chart progress insights, activity history filtering, and local workout calendar scheduling.',
      stack: ['Flutter', 'Provider', 'Firebase', 'fl_chart', 'SharedPreferences'],
      url: 'https://github.com/Joyy-dev/workout',
      caseStudyUrl: 'workout-tracker.html',
      demoUrl: '',
      demoVideo: '../assets/videos/workout-tracker-demo.mp4',
      demoPoster: '../assets/images/projects/workout-tracker-cover.jpg'
    },
    tixora: {
      title: 'Tixora',
      category: 'Events & discovery',
      description:
        'An event-focused mobile app project with a dark visual direction and Firebase authentication and notification work.',
      stack: ['Flutter', 'Firebase Auth', 'FCM'],
      url: 'https://github.com/Joyy-dev?tab=repositories',
      caseStudyUrl: 'tixora.html',
      demoUrl: '' // Add live demo URL when deployed
    },
    taskify: {
      title: 'Taskify',
      category: 'Productivity',
      description:
        'A task-management app in progress, planned around task categories, priorities, due dates, theme preferences, and a maintainable Flutter structure.',
      stack: ['Flutter', 'GetX', 'GetStorage'],
      url: 'https://github.com/Joyy-dev?tab=repositories',
      caseStudyUrl: 'taskify.html',
      demoUrl: '' // Add live demo URL when deployed
    },
    'gs-analyzer': {
      title: 'GS Analyzer',
      category: 'UI / developer tools · Contributor',
      description:
        'A Flutter desktop system-monitoring dashboard featuring real-time CPU load, memory allocation, active process exploration, thermal sensor panels, and configurable theme accents. I contributed to this project as the Frontend Developer; the project is owned by Olowogoke Iseoluwa.',
      credit: 'Role: Contributor (Frontend Developer) · Project Owner: Olowogoke Iseoluwa',
      stack: ['Flutter', 'Dart', 'Riverpod', 'ThemeExtension'],
      url: 'https://github.com/GS-SystemAnalyzer/core',
      caseStudyUrl: 'gs-analyzer.html',
      demoUrl: '',
      demoVideo: '../assets/videos/gs-analyzer-demo.mp4',
      demoPoster: '../assets/images/projects/gs-analyzer-cover.jpg'
    }
  };

  const filterButtons = [...document.querySelectorAll('.filter-btn')];
  const projectCards = [...document.querySelectorAll('.project-card')];
  const noResults = document.getElementById('noResults');

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.dataset.filter || 'all';

        filterButtons.forEach((item) => {
          const active = item === button;
          item.classList.toggle('active', active);
          item.setAttribute('aria-pressed', String(active));
        });

        let visible = 0;
        projectCards.forEach((card) => {
          const show = filter === 'all' || card.dataset.category === filter;
          card.hidden = !show;
          if (show) visible += 1;
        });

        if (noResults) {
          noResults.style.display = visible ? 'none' : 'block';
        }
      });
    });
  }

  const backdrop = document.getElementById('projectDialog');
  if (!backdrop) return;

  const dialogEl = backdrop.querySelector('.dialog');
  const closeButton = document.getElementById('dialogClose');
  const demoLink = document.getElementById('dialogDemo');
  const demoNote = document.getElementById('dialogDemoNote');
  const dialogKicker = document.getElementById('dialogKicker');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogDescription = document.getElementById('dialogDescription');
  const dialogCredit = document.getElementById('dialogCredit');
  const dialogStack = document.getElementById('dialogStack');
  const dialogLink = document.getElementById('dialogLink');
  const dialogCaseStudy = document.getElementById('dialogCaseStudy');
  const dialogVideoWrap = document.getElementById('dialogVideoWrap');
  const dialogVideo = document.getElementById('dialogVideo');

  let lastFocused = null;
  let activeProject = null;

  const resetDemoVideo = () => {
    if (dialogVideo) {
      dialogVideo.pause();
      dialogVideo.removeAttribute('src');
      dialogVideo.removeAttribute('poster');
      dialogVideo.load();
    }
    if (dialogVideoWrap) {
      dialogVideoWrap.hidden = true;
    }
    if (dialogEl) {
      dialogEl.classList.remove('has-video');
    }
  };

  const closeDialog = () => {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    resetDemoVideo();
    if (demoNote) {
      demoNote.hidden = true;
      demoNote.textContent = '';
    }
    activeProject = null;
    if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  };

  document.querySelectorAll('[data-open-project]').forEach((button) => {
    button.addEventListener('click', () => {
      const project = projectData[button.dataset.openProject];
      if (!project) return;

      activeProject = project;
      lastFocused = button;
      resetDemoVideo();
      dialogKicker.textContent = project.category;
      dialogTitle.textContent = project.title;
      dialogDescription.textContent = project.description;

      if (dialogCredit) {
        if (project.credit) {
          dialogCredit.textContent = project.credit;
          dialogCredit.hidden = false;
        } else {
          dialogCredit.textContent = '';
          dialogCredit.hidden = true;
        }
      }

      dialogStack.replaceChildren(
        ...project.stack.map((label) => {
          const chip = document.createElement('span');
          chip.className = 'tech-tag';
          chip.textContent = label;
          return chip;
        })
      );

      dialogLink.href = project.url;
      if (dialogCaseStudy) {
        if (project.caseStudyUrl) {
          dialogCaseStudy.href = project.caseStudyUrl;
          dialogCaseStudy.hidden = false;
        } else {
          dialogCaseStudy.hidden = true;
        }
      }

      if (demoNote) {
        demoNote.hidden = true;
        demoNote.textContent = '';
      }

      if (demoLink) {
        if (project.demoVideo) {
          demoLink.href = '#dialogVideoWrap';
          demoLink.removeAttribute('target');
          demoLink.classList.remove('is-coming-soon');
          demoLink.removeAttribute('aria-disabled');
          demoLink.setAttribute('aria-expanded', 'false');
          demoLink.innerHTML = 'Live demo <span class="arrow" aria-hidden="true">▶</span>';
          demoLink.title = `Watch ${project.title} live demo video`;
        } else if (project.demoUrl) {
          demoLink.href = project.demoUrl;
          demoLink.target = '_blank';
          demoLink.rel = 'noopener noreferrer';
          demoLink.classList.remove('is-coming-soon');
          demoLink.removeAttribute('aria-disabled');
          demoLink.removeAttribute('aria-expanded');
          demoLink.innerHTML = 'Live demo <span class="arrow" aria-hidden="true">↗</span>';
          demoLink.title = `Open ${project.title} live demo`;
        } else {
          demoLink.href = '#';
          demoLink.removeAttribute('target');
          demoLink.classList.add('is-coming-soon');
          demoLink.setAttribute('aria-disabled', 'true');
          demoLink.removeAttribute('aria-expanded');
          demoLink.innerHTML = 'Live demo <span class="demo-soon-badge">Coming soon</span>';
          demoLink.title = `${project.title} live demo coming soon`;
        }
      }

      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (closeButton) closeButton.focus();
    });
  });

  if (demoLink) {
    demoLink.addEventListener('click', (event) => {
      if (activeProject && activeProject.demoVideo && dialogVideoWrap && dialogVideo) {
        event.preventDefault();
        const isShowing = !dialogVideoWrap.hidden;
        if (isShowing) {
          resetDemoVideo();
          demoLink.setAttribute('aria-expanded', 'false');
          demoLink.innerHTML = 'Live demo <span class="arrow" aria-hidden="true">▶</span>';
        } else {
          if (activeProject.demoPoster) {
            dialogVideo.poster = activeProject.demoPoster;
          }
          dialogVideo.src = activeProject.demoVideo;
          dialogVideoWrap.hidden = false;
          if (dialogEl) dialogEl.classList.add('has-video');
          demoLink.setAttribute('aria-expanded', 'true');
          demoLink.innerHTML = 'Hide demo <span class="arrow" aria-hidden="true">✕</span>';
          dialogVideo.play().catch(() => {});
        }
        return;
      }

      if (!activeProject || !activeProject.demoUrl) {
        event.preventDefault();
        if (demoNote) {
          const name = activeProject ? activeProject.title : 'this project';
          demoNote.textContent = `Live demo for ${name} is coming soon. Explore the GitHub repository or case study in the meantime.`;
          demoNote.hidden = false;
        }
      }
    });
  }

  if (closeButton) closeButton.addEventListener('click', closeDialog);

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeDialog();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && backdrop.classList.contains('open')) {
      closeDialog();
    }
  });
});
