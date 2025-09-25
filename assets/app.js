
(function(){
  const qs = (s, el=document)=>el.querySelector(s);
  const qsa = (s, el=document)=>Array.from(el.querySelectorAll(s));

  // Enhanced Theme Management
  const root = document.documentElement;
  const darkToggle = qs('#darkToggle');
  const savedTheme = localStorage.getItem('s300_theme');
  
  function updateThemeButton() {
    const isDark = root.classList.contains('dark');
    darkToggle.textContent = isDark ? '☀️ Light' : '🌙 Dark';
  }
  
  if(savedTheme==='dark'){ 
    root.classList.add('dark');
  }
  updateThemeButton();
  
  darkToggle.addEventListener('click', ()=>{
    root.classList.toggle('dark');
    localStorage.setItem('s300_theme', root.classList.contains('dark') ? 'dark' : 'light');
    updateThemeButton();
  });
  
  qs('#printBtn').addEventListener('click', ()=> window.print());

  // Enhanced Search with Categories
  const search = qs('#siteSearch');
  const clear = qs('#clearSearch');
  let marks = [];
  
  function clearMarks(){
    marks.forEach(m=>{
      const parent = m.parentNode;
      parent.replaceChild(document.createTextNode(m.textContent), m);
      parent.normalize();
    });
    marks = [];
  }
  
  function doSearch(q){
    clearMarks();
    if(!q) return;
    
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig');
    qsa('article section').forEach(sec=>{
      qsa('h2, h3, h4, p, li, td', sec).forEach(node=>{
        node.childNodes.forEach(child=>{
          if(child.nodeType===3){
            const val = child.nodeValue;
            if(!val) return;
            let lastIndex = 0;
            val.replace(re, (match, offset)=>{
              const frag = document.createDocumentFragment();
              frag.appendChild(document.createTextNode(val.slice(lastIndex, offset)));
              const mark = document.createElement('mark');
              mark.textContent = match;
              marks.push(mark);
              frag.appendChild(mark);
              lastIndex = offset + match.length;
              child.parentNode.replaceChild(frag, child);
            });
          }
        });
      });
    });
    
    if(marks.length > 0) {
      marks[0].scrollIntoView({behavior:'smooth', block:'center'});
      // Show search results count
      updateSearchResults(marks.length);
    }
  }
  
  function updateSearchResults(count) {
    let resultDiv = qs('#searchResults');
    if (!resultDiv) {
      resultDiv = document.createElement('div');
      resultDiv.id = 'searchResults';
      resultDiv.className = 'text-sm text-muted mt-2';
      search.parentNode.appendChild(resultDiv);
    }
    
    if (count > 0) {
      resultDiv.textContent = `${count} result${count > 1 ? 's' : ''} found`;
      resultDiv.style.display = 'block';
    } else if (search.value.trim()) {
      resultDiv.textContent = 'No results found';
      resultDiv.style.display = 'block';
    } else {
      resultDiv.style.display = 'none';
    }
  }
  
  search.addEventListener('input', e=> {
    const query = e.target.value.trim();
    doSearch(query);
  });
  
  clear.addEventListener('click', ()=>{ 
    search.value=''; 
    doSearch(''); 
    updateSearchResults(0);
  });

  // Learning Path Filter
  const learningPathSelect = qs('#learningPath');
  if (learningPathSelect) {
    learningPathSelect.addEventListener('change', (e) => {
      const selectedPath = e.target.value;
      filterByLearningPath(selectedPath);
    });
  }
  
  function filterByLearningPath(level) {
    const navLinks = qsa('.sidebar nav a[data-level]');
    const sections = qsa('article section[id]');
    
    navLinks.forEach(link => {
      const linkLevel = link.dataset.level;
      if (level === 'all' || linkLevel === level || linkLevel === 'all') {
        link.style.display = 'flex';
      } else {
        link.style.display = 'none';
      }
    });
    
    // Update active nav highlighting
    updateActiveNavigation();
  }
  
  // Global functions for interactive elements
  window.showLearningPath = function(level) {
    const select = qs('#learningPath');
    if (select) {
      select.value = level;
      filterByLearningPath(level);
    }
    
    // Scroll to first relevant section
    const firstVisibleLink = qs(`.sidebar nav a[data-level="${level}"], .sidebar nav a[data-level="all"]`);
    if (firstVisibleLink) {
      const href = firstVisibleLink.getAttribute('href');
      if (href && href.startsWith('#')) {
        const target = qs(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }
  };
  
  window.showVideoPlaceholder = function(videoId) {
    alert(`Video placeholder: ${videoId}\n\nThis would open an instructional video about the selected topic. In a full implementation, this would integrate with your video hosting platform.`);
  };
  
  window.downloadTemplate = function(templateId) {
    alert(`Template download: ${templateId}\n\nThis would download a relevant template or checklist. In a full implementation, this would serve actual files from your resource library.`);
  };

  // Quiz functionality with specific feedback for each quiz
  const quizFeedback = {
    'change-management': {
      correct: '<b>Correct!</b> Pending changes appear in the "Pending Changes" column for forecasting purposes, while Approved changes actually revise the estimate totals. This allows you to track work that must proceed before final approval.',
      incorrect: '<b>Not quite right.</b> Think about the purpose of pending vs approved changes in project forecasting. Pending changes help with "what-if" scenarios and work that must proceed before final approval.'
    },
    'pcco': {
      correct: '<b>Excellent!</b> These two checkboxes ensure that approved changes are properly processed through accounting and that the contract value reflects the change order amount.',
      incorrect: '<b>Try again.</b> For approved Prime Contract Change Orders, you need to ensure the change affects both the accounting records and the contract value.'
    },
    'estimates': {
      correct: '<b>Perfect!</b> This maintains the integrity of the Original Estimate while properly tracking approved changes separately, which is essential for audit trails and reporting.',
      incorrect: '<b>Not correct.</b> Never overwrite the Original Estimate once it\'s finalized. Always maintain the base estimate and track changes separately.'
    },
    'cco': {
      correct: '<b>Right!</b> Releasing/posting a CCO updates the commitment amounts in Job Cost reports, ensuring your committed cost reports show the revised amounts.',
      incorrect: '<b>Not quite.</b> The primary purpose of releasing/posting a CCO is to update the commitment ledger and reports in Job Cost.'
    },
    'gmp': {
      correct: '<b>Correct!</b> This organization provides clean reporting buckets that separate base work from changes, contingency usage, and allowance drawdowns.',
      incorrect: '<b>Try again.</b> For GMP contracts, the Extra organization should reflect the different types of costs: base work, owner changes, contingency, and allowances.'
    },
    'troubleshooting': {
      correct: '<b>Exactly right!</b> This is the most common cause. When "Use PJ for Change Management" is enabled, change orders are managed in the Project Management module instead of Job Cost.',
      incorrect: '<b>Not the main issue.</b> This is typically a configuration or security issue, not a technical problem with the software installation.'
    }
  };

  window.selectQuizAnswer = function(element, isCorrect) {
    // Remove previous selections
    const options = element.parentNode.querySelectorAll('li');
    options.forEach(opt => opt.classList.remove('selected'));
    
    // Mark current selection
    element.classList.add('selected');
    
    // Determine quiz type from the heading
    const quizContainer = element.closest('.quiz-container');
    const heading = quizContainer.querySelector('h3').textContent;
    let quizType = 'change-management'; // default
    
    if (heading.includes('Prime Contract')) quizType = 'pcco';
    else if (heading.includes('Job Cost Estimates')) quizType = 'estimates';
    else if (heading.includes('Commitment Change Orders')) quizType = 'cco';
    else if (heading.includes('GMP/CMAR')) quizType = 'gmp';
    else if (heading.includes('Troubleshooting')) quizType = 'troubleshooting';
    
    // Show feedback
    const feedback = quizContainer.querySelector('.quiz-feedback');
    if (feedback) {
      feedback.style.display = 'block';
      feedback.className = isCorrect ? 'quiz-feedback correct' : 'quiz-feedback incorrect';
      
      const feedbackData = quizFeedback[quizType];
      feedback.innerHTML = isCorrect ? feedbackData.correct : feedbackData.incorrect;
    }
  };

  // Feedback collection
  window.submitFeedback = function() {
    const feedbackText = qs('#feedbackText');
    const rating = qs('input[name="rating"]:checked');
    
    if (!feedbackText || !rating) {
      alert('Please provide both a rating and comments.');
      return;
    }
    
    // In a real implementation, this would submit to a backend
    alert(`Thank you for your feedback!\n\nRating: ${rating.value}\nComments: ${feedbackText.value}\n\nYour feedback helps us improve the guide.`);
    
    // Clear form
    feedbackText.value = '';
    rating.checked = false;
  };

  // Progress Tracking
  function updateProgress() {
    const allCheckboxes = qsa('.checklist input[type=checkbox]');
    const checkedBoxes = qsa('.checklist input[type=checkbox]:checked');
    const percentage = allCheckboxes.length > 0 ? Math.round((checkedBoxes.length / allCheckboxes.length) * 100) : 0;
    
    const progressFill = qs('#progressFill');
    const progressText = qs('#progressText');
    const totalTasks = qs('#totalTasks');
    
    if (progressFill) {
      progressFill.style.width = `${percentage}%`;
    }
    
    if (progressText) {
      progressText.textContent = `${percentage}% Complete (${checkedBoxes.length}/${allCheckboxes.length} tasks)`;
    }
    
    if (totalTasks) {
      totalTasks.textContent = `${allCheckboxes.length}`;
    }
    
    // Store progress
    localStorage.setItem('s300_progress', percentage.toString());
  }
  
  // Load saved progress
  function loadProgress() {
    const savedProgress = localStorage.getItem('s300_progress');
    if (savedProgress) {
      const progressFill = qs('#progressFill');
      if (progressFill) {
        progressFill.style.width = `${savedProgress}%`;
      }
    }
  }

  // Screenshot uploads with preview
  qsa('.screenshot').forEach(section => {
    const input = qs('.shotUpload', section);
    if(!input) return;
    
    input.addEventListener('change', e=>{
      const f = e.target.files[0];
      if(!f) return;
      
      // Remove existing images
      qsa('img', section).forEach(img => img.remove());
      
      const img = new Image();
      img.onload = () => { 
        section.appendChild(img);
        // Add image controls
        const controls = document.createElement('div');
        controls.className = 'mt-2 text-center';
        controls.innerHTML = `
          <button onclick="this.parentNode.parentNode.querySelector('img').remove(); this.parentNode.remove();" class="text-sm">❌ Remove Image</button>
        `;
        section.appendChild(controls);
      };
      img.alt = `Screenshot: ${section.querySelector('figcaption')?.textContent || 'User uploaded image'}`;
      img.src = URL.createObjectURL(f);
    });
  });

  // Enhanced Checklist Management
  qsa('.checklist input[type=checkbox]').forEach(cb=>{
    const key = 's300_ck_' + (cb.dataset.key || cb.name || Math.random());
    const v = localStorage.getItem(key);
    if(v==='1') cb.checked = true;
    
    cb.addEventListener('change', ()=> {
      localStorage.setItem(key, cb.checked ? '1' : '0');
      updateProgress();
      
      // Add completion animation
      if (cb.checked) {
        cb.parentNode.style.animation = 'fadeIn 0.3s ease-out';
      }
    });
  });

  // Active Navigation Highlighting
  function updateActiveNavigation() {
    const navLinks = qsa('.sidebar nav a[href^="#"]');
    const sections = qsa('article section[id]');
    
    function highlightNavigation() {
      let currentSection = '';
      
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 100 && rect.bottom >= 100) {
          currentSection = section.id;
        }
      });
      
      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${currentSection}`) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      });
    }
    
    // Throttled scroll listener
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          highlightNavigation();
          ticking = false;
        });
        ticking = true;
      }
    });
    
    // Initial highlight
    highlightNavigation();
  }

  // Smooth scroll for navigation links
  qsa('.sidebar nav a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = qs(link.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Initialize everything when DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    updateProgress();
    updateActiveNavigation();
    updateSearchResults(0);
  });

  // Initialize immediately for elements that are already loaded
  loadProgress();
  updateProgress();
  updateActiveNavigation();
})();
