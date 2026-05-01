/* ========================================
   WealthCraft – script.js
   All interactivity: charts, calculator,
   dark mode, navigation, animations
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ── Dark / Light Mode ──
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('i');
    const savedTheme = localStorage.getItem('wc-theme');

    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeIcon.classList.replace('fa-moon', 'fa-sun');
    }

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (isDark) {
            document.documentElement.removeAttribute('data-theme');
            themeIcon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('wc-theme', 'light');
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('wc-theme', 'dark');
        }
        // Update charts for theme change
        updateChartsTheme();
    });

    function getChartTextColor() {
        return document.documentElement.getAttribute('data-theme') === 'dark'
            ? '#A0AEC0' : '#4A5568';
    }

    function getChartGridColor() {
        return document.documentElement.getAttribute('data-theme') === 'dark'
            ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    }

    // ── Mobile Navigation ──
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // ── Sticky Navbar ──
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 50);
    });

    // ── Active Nav Link ──
    const sections = document.querySelectorAll('section[id]');
    const navLinkEls = document.querySelectorAll('.nav-link');

    function updateActiveNav() {
        const scrollPos = window.scrollY + 120;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            if (scrollPos >= top && scrollPos < top + height) {
                navLinkEls.forEach(l => l.classList.remove('active'));
                const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
                if (activeLink) activeLink.classList.add('active');
            }
        });
    }
    window.addEventListener('scroll', updateActiveNav);

    // ── Scroll Progress ──
    const scrollProgress = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = (window.scrollY / docHeight) * 100;
        scrollProgress.style.width = scrolled + '%';
    });

    // ── Back to Top ──
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        backToTop.classList.toggle('visible', window.scrollY > 500);
    });
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ── Fade-in on Scroll ──
    const fadeEls = document.querySelectorAll('.fade-in');
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(el => fadeObserver.observe(el));

    // ── Animated Counters ──
    const statEls = document.querySelectorAll('.hero-stat-value');
    let countersStarted = false;

    function animateCounters() {
        if (countersStarted) return;
        countersStarted = true;
        statEls.forEach(el => {
            const target = parseInt(el.getAttribute('data-target'));
            const duration = 2000;
            const startTime = performance.now();

            function tick(now) {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.floor(eased * target).toLocaleString();
                if (progress < 1) requestAnimationFrame(tick);
                else el.textContent = target.toLocaleString();
            }
            requestAnimationFrame(tick);
        });
    }

    const heroObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) animateCounters();
        });
    }, { threshold: 0.3 });

    const heroStatsEl = document.querySelector('.hero-stats');
    if (heroStatsEl) heroObserver.observe(heroStatsEl);

    // ── Hero Mini Chart ──
    const heroCtx = document.getElementById('heroMiniChart');
    let heroChart;
    if (heroCtx) {
        heroChart = new Chart(heroCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    data: [100, 108, 105, 115, 112, 125, 122, 135, 140, 138, 150, 158],
                    borderColor: '#00C897',
                    backgroundColor: 'rgba(0, 200, 151, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    pointHoverBackgroundColor: '#00C897'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: {
                        display: true,
                        ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 } },
                        grid: { display: false }
                    },
                    y: {
                        display: true,
                        ticks: { color: 'rgba(255,255,255,0.4)', font: { size: 10 } },
                        grid: { color: 'rgba(255,255,255,0.05)' }
                    }
                },
                interaction: { intersect: false, mode: 'index' }
            }
        });
        heroCtx.parentElement.style.height = '200px';
    }

    // ── Allocation Pie Chart ──
    const allocCtx = document.getElementById('allocationChart');
    let allocChart;
    if (allocCtx) {
        allocChart = new Chart(allocCtx, {
            type: 'doughnut',
            data: {
                labels: ['Equity', 'Mutual Funds', 'Bonds', 'Gold', 'Cash'],
                datasets: [{
                    data: [40, 25, 15, 10, 10],
                    backgroundColor: ['#0B3C5D', '#1CA7A6', '#00C897', '#FFD700', '#A0AEC0'],
                    borderWidth: 3,
                    borderColor: document.documentElement.getAttribute('data-theme') === 'dark' ? '#112240' : '#fff',
                    hoverOffset: 12
                }]
            },
            options: {
                responsive: true,
                cutout: '65%',
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 16,
                            usePointStyle: true,
                            pointStyleWidth: 10,
                            color: getChartTextColor(),
                            font: { size: 12, family: 'Inter' }
                        }
                    }
                }
            }
        });
    }

    // ── Performance Line Chart ──
    const perfCtx = document.getElementById('performanceChart');
    let perfChart;
    const baseReturns = [100, 112, 126, 138, 155, 172];
    const years = ['2021', '2022', '2023', '2024', '2025', '2026'];

    function buildPerfChart(data) {
        if (perfChart) perfChart.destroy();
        perfChart = new Chart(perfCtx, {
            type: 'line',
            data: {
                labels: years,
                datasets: [{
                    label: 'Portfolio Value (₹ in Lakhs)',
                    data: data,
                    borderColor: '#1CA7A6',
                    backgroundColor: createGradient(perfCtx, '#1CA7A6'),
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 5,
                    pointBackgroundColor: '#1CA7A6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: getChartTextColor(), font: { family: 'Inter' } }
                    },
                    tooltip: {
                        callbacks: {
                            label: ctx => `₹${ctx.parsed.y.toFixed(1)} Lakhs`
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: getChartTextColor() },
                        grid: { color: getChartGridColor() }
                    },
                    y: {
                        ticks: {
                            color: getChartTextColor(),
                            callback: val => '₹' + val + 'L'
                        },
                        grid: { color: getChartGridColor() }
                    }
                }
            }
        });
    }

    function createGradient(canvas, color) {
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, color + '40');
        gradient.addColorStop(1, color + '05');
        return gradient;
    }

    if (perfCtx) {
        perfCtx.parentElement.style.height = '350px';
        buildPerfChart([...baseReturns]);
        updateCAGR(baseReturns);
    }

    // Recalculate Portfolio
    const recalcBtn = document.getElementById('recalculateBtn');
    if (recalcBtn) {
        recalcBtn.addEventListener('click', () => {
            const newData = baseReturns.map((val, i) => {
                if (i === 0) return 100;
                const variation = 1 + (Math.random() * 0.3 - 0.1);
                return parseFloat((baseReturns[i] * variation).toFixed(1));
            });
            // Ensure monotonically increasing with some logic
            for (let i = 1; i < newData.length; i++) {
                if (newData[i] <= newData[i - 1]) {
                    newData[i] = newData[i - 1] + (Math.random() * 8 + 2);
                }
                newData[i] = parseFloat(newData[i].toFixed(1));
            }
            buildPerfChart(newData);
            updateCAGR(newData);
        });
    }

    function updateCAGR(data) {
        const start = data[0];
        const end = data[data.length - 1];
        const n = data.length - 1;
        const cagr = (Math.pow(end / start, 1 / n) - 1) * 100;
        document.getElementById('cagrValue').textContent = cagr.toFixed(1) + '%';
    }

    // ── Service Detail Panels ──
    document.querySelectorAll('.learn-more-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetPanel = document.getElementById(targetId);
            if (!targetPanel) return;

            // Toggle visibility
            const isVisible = targetPanel.classList.contains('visible');
            document.querySelectorAll('.service-detail').forEach(d => d.classList.remove('visible'));

            if (!isVisible) {
                targetPanel.classList.add('visible');
                setTimeout(() => {
                    targetPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 100);
            }
        });
    });

    // ── Blog Modal ──
    const blogModal = document.getElementById('blogModal');
    const blogModalBody = document.getElementById('blogModalBody');
    const blogModalClose = document.getElementById('blogModalClose');

    const blogContent = {
        1: {
            title: 'Wealth Management Strategies for Young Investors',
            date: 'February 15, 2026',
            category: 'Wealth',
            content: `
                <p>Starting your investment journey early is one of the most powerful financial decisions you can make. The magic of compounding works best when given time, and young investors have the ultimate advantage: a long investment horizon.</p>
                <h3>Why Start Early?</h3>
                <p>Consider this: investing ₹10,000 per month starting at age 25 at a 12% annual return gives you approximately ₹3.5 crore by age 55. Wait until 35, and the same monthly investment yields only about ₹1.2 crore. That 10-year head start nearly triples your wealth.</p>
                <h3>Key Strategies</h3>
                <ul>
                    <li><strong>Diversify Across Asset Classes:</strong> Don't put all your money in one basket. Spread across equity, debt, gold, and liquid funds.</li>
                    <li><strong>SIP Over Lump Sum:</strong> Systematic Investment Plans allow rupee cost averaging, reducing the impact of market volatility.</li>
                    <li><strong>Emergency Fund First:</strong> Before investing aggressively, build a 6-month expense buffer in liquid instruments.</li>
                    <li><strong>Tax-Advantaged Instruments:</strong> Utilize ELSS, PPF, and NPS for tax-efficient wealth creation.</li>
                    <li><strong>Avoid Emotional Investing:</strong> Stay the course during market dips. Time in the market beats timing the market.</li>
                </ul>
                <h3>The Bottom Line</h3>
                <p>Wealth management isn't about getting rich quick — it's about disciplined, long-term strategy. Start small, stay consistent, and let compounding do the heavy lifting. The best time to start investing was yesterday. The second best time is today.</p>
            `
        },
        2: {
            title: 'Mastering Budgeting in Your 20s and 30s',
            date: 'January 28, 2026',
            category: 'Budgeting',
            content: `
                <p>Your 20s and 30s are arguably the most financially formative decades of your life. These are the years where income grows, lifestyle expenses expand, and financial habits are cemented. Mastering budgeting during this period sets the foundation for lifelong financial well-being.</p>
                <h3>The 50-30-20 Rule</h3>
                <p>A simple yet effective framework: allocate 50% of your take-home income to needs (rent, groceries, EMIs), 30% to wants (dining, entertainment, travel), and 20% to savings and investments. This ensures you live comfortably while building a financial cushion.</p>
                <h3>Common Budgeting Mistakes</h3>
                <ul>
                    <li><strong>Lifestyle Inflation:</strong> When income rises, expenses don't need to rise proportionally. Save the incremental income.</li>
                    <li><strong>Ignoring Small Expenses:</strong> Daily coffee, subscription services, and impulse buys compound into significant annual expenses.</li>
                    <li><strong>No Budget Tracking:</strong> What gets measured gets managed. Use apps or spreadsheets to track every rupee.</li>
                    <li><strong>Delaying Insurance:</strong> Health and term insurance are cheapest when you're young. Don't wait for a health scare.</li>
                </ul>
                <h3>Actionable Tips</h3>
                <p>Automate your savings — set up auto-debit SIPs on salary day. Pay yourself first. Use separate bank accounts for spending, savings, and investments. Review your budget quarterly, not just annually. And remember: budgeting isn't about restricting yourself — it's about giving every rupee a purpose.</p>
            `
        },
        3: {
            title: 'Retirement Planning: How Early is Early Enough?',
            date: 'January 10, 2026',
            category: 'Retirement',
            content: `
                <p>The idea of retirement planning in your 20s might seem premature, even absurd. But the mathematics of compounding tells a different story. The earlier you start, the less you need to save each month, and the larger your eventual corpus.</p>
                <h3>The Cost of Delay</h3>
                <p>A 25-year-old investing ₹5,000/month at 12% returns accumulates ₹1.76 crore by age 60. A 35-year-old needs to invest ₹16,000/month to reach the same corpus. Starting a decade later costs you over 3x more per month.</p>
                <h3>Building Your Retirement Plan</h3>
                <ul>
                    <li><strong>Define Your Retirement Lifestyle:</strong> Estimate your post-retirement monthly expenses. Factor in inflation at 6-7% per annum.</li>
                    <li><strong>Calculate Your Target Corpus:</strong> Use the 25x rule — your retirement corpus should be 25 times your estimated annual expenses at retirement.</li>
                    <li><strong>Choose the Right Instruments:</strong> A mix of EPF, PPF, NPS, equity mutual funds, and personal pension plans provides tax efficiency and growth.</li>
                    <li><strong>Healthcare Planning:</strong> Medical expenses are the single largest retirement cost. Secure a comprehensive health insurance policy early.</li>
                    <li><strong>Annual Review:</strong> Reassess your plan every year. Adjust contributions as your income grows.</li>
                </ul>
                <h3>The Key Takeaway</h3>
                <p>Retirement isn't a distant concept — it's a financial milestone that requires proactive planning. The earlier you start, the more options you have. Don't trade your future for present comforts. A disciplined 20-something with a retirement plan will always outperform a panicking 50-something without one.</p>
            `
        }
    };

    document.querySelectorAll('.blog-read-more').forEach(btn => {
        btn.addEventListener('click', () => {
            const blogId = btn.getAttribute('data-blog');
            const blog = blogContent[blogId];
            if (!blog) return;

            blogModalBody.innerHTML = `
                <h2>${blog.title}</h2>
                <p class="blog-meta"><i class="far fa-calendar"></i> ${blog.date} &nbsp;|&nbsp; <i class="fas fa-tag"></i> ${blog.category}</p>
                ${blog.content}
            `;

            blogModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    blogModalClose.addEventListener('click', closeBlogModal);
    blogModal.addEventListener('click', (e) => {
        if (e.target === blogModal) closeBlogModal();
    });

    function closeBlogModal() {
        blogModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeBlogModal();
    });

    // ── Retirement Calculator ──
    const calcBtn = document.getElementById('calculateBtn');
    let retChart;

    function calculateRetirement() {
        const currentAge = parseInt(document.getElementById('currentAge').value) || 25;
        const retirementAge = parseInt(document.getElementById('retirementAge').value) || 60;
        const monthly = parseInt(document.getElementById('monthlyInvestment').value) || 10000;
        const rate = parseFloat(document.getElementById('expectedReturn').value) || 12;

        if (retirementAge <= currentAge) {
            document.getElementById('futureValue').textContent = 'Invalid ages';
            return;
        }

        const years = retirementAge - currentAge;
        const monthlyRate = rate / 100 / 12;
        const totalMonths = years * 12;

        // FV of SIP = P * [((1 + r)^n - 1) / r] * (1 + r)
        const fv = monthly * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate);
        const totalInvestment = monthly * totalMonths;
        const wealthGained = fv - totalInvestment;

        document.getElementById('totalInvestment').textContent = formatCurrency(totalInvestment);
        document.getElementById('futureValue').textContent = formatCurrency(fv);
        document.getElementById('wealthGained').textContent = formatCurrency(wealthGained);

        // Build yearly data for chart
        const chartLabels = [];
        const investedData = [];
        const futureData = [];

        for (let y = 0; y <= years; y += Math.max(1, Math.floor(years / 10))) {
            const m = y * 12;
            const invested = monthly * m;
            const fvAtYear = m === 0 ? 0 : monthly * ((Math.pow(1 + monthlyRate, m) - 1) / monthlyRate) * (1 + monthlyRate);
            chartLabels.push(`Age ${currentAge + y}`);
            investedData.push(Math.round(invested));
            futureData.push(Math.round(fvAtYear));
        }

        // Add final year if not already there
        const lastLabel = `Age ${retirementAge}`;
        if (chartLabels[chartLabels.length - 1] !== lastLabel) {
            chartLabels.push(lastLabel);
            investedData.push(Math.round(totalInvestment));
            futureData.push(Math.round(fv));
        }

        buildRetChart(chartLabels, investedData, futureData);
    }

    function buildRetChart(labels, invested, future) {
        const ctx = document.getElementById('retirementChart');
        if (retChart) retChart.destroy();

        retChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Amount Invested',
                        data: invested,
                        backgroundColor: '#0B3C5D',
                        borderRadius: 6,
                        barPercentage: 0.7
                    },
                    {
                        label: 'Future Value',
                        data: future,
                        backgroundColor: '#00C897',
                        borderRadius: 6,
                        barPercentage: 0.7
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: getChartTextColor(), font: { family: 'Inter' } }
                    },
                    tooltip: {
                        callbacks: {
                            label: ctx => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: getChartTextColor(), font: { size: 11 } },
                        grid: { display: false }
                    },
                    y: {
                        ticks: {
                            color: getChartTextColor(),
                            callback: val => formatShort(val)
                        },
                        grid: { color: getChartGridColor() }
                    }
                }
            }
        });
        ctx.parentElement.style.height = '300px';
    }

    function formatCurrency(num) {
        if (num >= 10000000) return '₹' + (num / 10000000).toFixed(2) + ' Cr';
        if (num >= 100000) return '₹' + (num / 100000).toFixed(2) + ' L';
        return '₹' + num.toLocaleString('en-IN');
    }

    function formatShort(num) {
        if (num >= 10000000) return (num / 10000000).toFixed(1) + 'Cr';
        if (num >= 100000) return (num / 100000).toFixed(1) + 'L';
        if (num >= 1000) return (num / 1000).toFixed(0) + 'K';
        return num.toString();
    }

    if (calcBtn) {
        calcBtn.addEventListener('click', calculateRetirement);
        // Auto-calculate on load
        calculateRetirement();
    }

    // ── FAQ Accordion ──
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const isActive = item.classList.contains('active');

            // Close all
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

            if (!isActive) item.classList.add('active');
        });
    });

    // ── Newsletter Form ──
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterMsg = document.getElementById('newsletterMsg');

    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('newsletterEmail').value.trim();
            if (email && email.includes('@')) {
                newsletterMsg.textContent = '✓ Thank you! You have been subscribed to our newsletter.';
                document.getElementById('newsletterEmail').value = '';
                setTimeout(() => { newsletterMsg.textContent = ''; }, 5000);
            }
        });
    }

    // ── Contact Form ──
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            let isValid = true;

            const name = document.getElementById('contactName');
            const email = document.getElementById('contactEmail');
            const message = document.getElementById('contactMessage');
            const nameError = document.getElementById('nameError');
            const emailError = document.getElementById('emailError');
            const messageError = document.getElementById('messageError');
            const contactSuccess = document.getElementById('contactSuccess');

            // Reset
            nameError.textContent = '';
            emailError.textContent = '';
            messageError.textContent = '';
            contactSuccess.textContent = '';

            if (name.value.trim().length < 2) {
                nameError.textContent = 'Please enter your full name.';
                isValid = false;
            }

            if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
                emailError.textContent = 'Please enter a valid email address.';
                isValid = false;
            }

            if (message.value.trim().length < 10) {
                messageError.textContent = 'Message must be at least 10 characters.';
                isValid = false;
            }

            if (isValid) {
                contactSuccess.textContent = '✓ Thank you! Your message has been sent successfully. We\'ll get back to you within 24 hours.';
                contactForm.reset();
                setTimeout(() => { contactSuccess.textContent = ''; }, 6000);
            }
        });
    }

    // ── Update Charts on Theme Change ──
    function updateChartsTheme() {
        const textCol = getChartTextColor();
        const gridCol = getChartGridColor();
        const borderCol = document.documentElement.getAttribute('data-theme') === 'dark' ? '#112240' : '#fff';

        if (allocChart) {
            allocChart.data.datasets[0].borderColor = borderCol;
            allocChart.options.plugins.legend.labels.color = textCol;
            allocChart.update();
        }

        if (perfChart) {
            perfChart.options.plugins.legend.labels.color = textCol;
            perfChart.options.scales.x.ticks.color = textCol;
            perfChart.options.scales.y.ticks.color = textCol;
            perfChart.options.scales.x.grid.color = gridCol;
            perfChart.options.scales.y.grid.color = gridCol;
            perfChart.update();
        }

        if (retChart) {
            retChart.options.plugins.legend.labels.color = textCol;
            retChart.options.scales.x.ticks.color = textCol;
            retChart.options.scales.y.ticks.color = textCol;
            retChart.options.scales.y.grid.color = gridCol;
            retChart.update();
        }
    }

    // ── Floating Chatbot Widget ──
    const chatbotWidget = document.getElementById('chatbotWidget');
    const chatbotToggle = document.getElementById('chatbotToggle');
    const chatbotPanel = document.getElementById('chatbotPanel');
    const chatbotMinimize = document.getElementById('chatbotMinimize');
    const chatbotClose = document.getElementById('chatbotClose');
    const chatbotBadge = document.getElementById('chatbotBadge');
    const chatbotIframe = document.getElementById('chatbotIframe');
    let chatbotIframeLoaded = false;
    let chatbotOpened = false;

    function openChatbot() {
        chatbotWidget.classList.add('open');
        chatbotBadge.classList.add('hidden');
        chatbotOpened = true;

        // Lazy-load the iframe only on first open
        if (!chatbotIframeLoaded && chatbotIframe) {
            const realSrc = chatbotIframe.getAttribute('data-src');
            if (realSrc) {
                chatbotIframe.src = realSrc;
                chatbotIframeLoaded = true;
            }
        }
    }

    function closeChatbot() {
        chatbotWidget.classList.remove('open');
    }

    if (chatbotToggle) {
        chatbotToggle.addEventListener('click', () => {
            const isOpen = chatbotWidget.classList.contains('open');
            if (isOpen) {
                closeChatbot();
            } else {
                openChatbot();
            }
        });
    }

    if (chatbotMinimize) {
        chatbotMinimize.addEventListener('click', closeChatbot);
    }

    if (chatbotClose) {
        chatbotClose.addEventListener('click', closeChatbot);
    }

    // Close chatbot on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && chatbotWidget && chatbotWidget.classList.contains('open')) {
            closeChatbot();
        }
    });

    // Show notification badge after 5 seconds if user hasn't opened chatbot yet
    setTimeout(() => {
        if (!chatbotOpened && chatbotBadge) {
            chatbotBadge.classList.remove('hidden');
        }
    }, 5000);

});
