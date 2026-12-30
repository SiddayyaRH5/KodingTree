package com.kodingtree.website.config;

import com.kodingtree.website.model.Course;
import com.kodingtree.website.model.Placement;
import com.kodingtree.website.model.Trainer;
import com.kodingtree.website.repository.CourseRepository;
import com.kodingtree.website.repository.PlacementRepository;
import com.kodingtree.website.repository.TrainerRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    private static final String PYTHON_SUMMARY =
        "Koding Tree's Python Full Stack with Gen AI is a 150-hour professional course covering everything from core logic to advanced system architecture and multithreading.";

    private static final String PYTHON_SYLLABUS =
        "Code Genesis: Introduction, Features and Applications; Setup; Variables, Keywords, Data Types; Memory Allocation & IDLE; Operators and Expressions.\n" +
        "Logic Craft: Looping Statements; Conditional Statements; Loop Control.\n" +
        "Data Alchemy: Lists, Tuples, Sets, Dictionaries; Indexing, Slicing; String Manipulation; Collection Functions; Comprehensions.\n" +
        "Function Forge: Function Types; Default & Named Arguments; Nested Functions; Scope Handling.\n" +
        "Modular Mastery: Modules, Libraries, and Packages; Importing; Inbuilt and user-defined Modules.\n" +
        "OOP Realm: Classes, Objects; Constructors, Methods; Inheritance, Polymorphism, Encapsulation and Abstraction; Operator Overloading – Dunder Methods.\n" +
        "Error Arsenal: Exception; try-catch-finally; Exception Types: Built-in & Custom; raise and assert statements.\n" +
        "File Flux: File I/O; Serialization: JSON and Pickle; File Handling Best Practices.\n" +
        "Code Harmony: Lambda Functions; Map, Filter; Decorators; Iterators; Generators.\n" +
        "Threadsmith: Introduction; Process and Threads; Thread Synchronization; Inter Thread Communication; Dead Lock; Daemon Threads.";

    private static final String PLAYWRIGHT_SUMMARY =
        "Koding Tree's Playwright with AI is a 150-hour modern browser automation program covering JavaScript/TypeScript fundamentals, Playwright end-to-end testing, API testing, AI-assisted automation, frameworks and CI/CD.";

    private static final String PLAYWRIGHT_SYLLABUS =
        "XPath – Basic: XPath HTML tree path; Absolute vs Relative XPath (//input[@name='username']); Wildcard (//*[@id='a1']); Index 1-based (//input[1], (//img)[last()], (//img)[3]); Logical AND, OR & NOT; Exact text & dot notation (//a[text()='Google'], //a[.='Google']); Partial text with starts-with() & contains(); XPath 1.0 browser support.\n" +
        "XPath – Axes & Dependent Element Traversal: child (/) & parent (/..); descendant (//) & ancestor; following-sibling & preceding-sibling; IE & DE (Independent & Dependent Element) pattern; Full traversal (//td[.='Pencil']/../td[3]); Checkbox by row; Real-world practice on Flipkart, Amazon & MakeMyTrip dynamic listings.\n" +
        "Locator Filtering, Chaining & iFrames: Filtering with hasText, hasNotText, has & visible; first(), last(), nth(n), count() & all(); Combining locators with and() & or(); allTextContents() & allInnerTexts(); iFrames via frameLocator(), contentFrame(), frame({name/url}) & frames() array; Shadow DOM direct access.\n" +
        "Element Actions & Page API – 33 Methods: Interaction methods (click, right click, dblclick, fill, clear, pressSequentially, press, check/uncheck, hover, dragTo, scrollIntoViewIfNeeded, boundingBox, focus/blur/highlight); State checks & data extraction (isVisible, isHidden, isEnabled, isChecked, getAttribute, textContent, innerText, inputValue); Element & full-page screenshots; dragAndDrop; Raw mouse & keyboard APIs; Trace viewer (--trace=on & trace.playwright.dev).\n" +
        "Special Element Handling: Select/Listbox handling with selectOption() by value, label, index & multi-select; Reading options in DevTools console; JS popups (alert, confirm, prompt) via page.once('dialog', ...), accept, dismiss & fill; HTML modal popups; New tab handling with waitForEvent('page') & switching tabs.\n" +
        "API Testing & Browser Context: Built-in request fixture; GET & POST requests with JSON body; response.status() & response.json(); Verify broken links across all <a href> elements; Browser context isolation (cookies & storage); Multiple contexts per browser; Combining API + browser testing & API login state setup.\n" +
        "Synchronisation & Timeouts: Timeout configuration (default 30,000ms, test.setTimeout, test.slow, setDefaultTimeout, setDefaultNavigationTimeout, config actionTimeout & navigationTimeout); Smart wait methods (waitForTimeout, locator.waitFor with attached/visible/hidden/detached, waitForSelector, waitForURL exact & predicate, waitForLoadState('networkidle'), waitForFunction).\n" +
        "Assertions – expect() API: Page-level assertions (toHaveTitle, toHaveURL, toHaveScreenshot); Element-level assertions (toHaveAttribute, toBeVisible, toBeHidden, toBeEnabled, toBeDisabled, toBeChecked, toBeEditable, toBeAttached, toBeEmpty, toHaveValue, toHaveText, toHaveClass, toHaveId, toHaveCSS, toHaveScreenshot); Value-level assertions (toBe, toEqual, toContain, toBeLessThan, toBeGreaterThan, toBeLessThanOrEqual); Default/global expect timeout; Hard vs soft assertions (expect.soft); Negating assertions (.not).\n" +
        "Data-Driven Testing & Remote Execution: Import JSON test data & loop with for...of; Read Excel data with xlsx (XLSX.readFile, sheet_to_json); Compatibility testing (Chromium, Firefox, WebKit); Remote server (npx playwright run-server) & chromium.connect(); SauceLabs cloud platform (saucectl, .sauce/config.yml); Parallel execution, workers & fullyParallel config.\n" +
        "B149_AFW – Full Automation Framework: Page Object Model (POM) encapsulation, JSDoc typing & export/import classes; Hooks (beforeAll, beforeEach, afterEach, afterAll), test.describe, skip/only, custom fixtures (base_test.js), global_setup.js & global_teardown.js with storageState.json; Allure Reports setup, generation & open; Tags & --grep; GitHub & Jenkins Free Style project integration, build steps & post-build schedule.";

    private static final String DATA_ANALYTICS_SUMMARY =
        "Koding Tree's Data Analytics is a 150-hour hands-on program covering Excel, Business Statistics, SQL/MySQL, Python for data analysis, Power BI, Tableau and AI-assisted analytics with ChatGPT, finishing with an end-to-end capstone project.";

    private static final String DATA_ANALYTICS_SYLLABUS =
        "Excel Foundations: Workbook and worksheet basics; Data entry and formatting; Cell references (relative, absolute, mixed); Formulas and functions; Sorting and filtering; Data validation; Conditional formatting; Charts.\n" +
        "Advanced Excel: Logical and text functions; VLOOKUP, HLOOKUP, XLOOKUP; INDEX and MATCH; Pivot tables and pivot charts; Power Query; What-if analysis; Macros; Interactive dashboards.\n" +
        "Business Statistics: Types of data; Mean, median and mode; Variance and standard deviation; Probability; Normal distribution; Sampling; Hypothesis testing; Correlation and regression.\n" +
        "SQL & MySQL: DBMS and RDBMS; Data types and constraints; DDL, DML, DQL, TCL and DCL; Filtering and sorting; Aggregate functions; GROUP BY and HAVING; Joins; Subqueries; Views; Window functions.\n" +
        "Python Programming: Variables and data types; Operators; Conditional statements and loops; Lists, tuples, sets and dictionaries; Functions; Modules and packages; Exception handling; File handling.\n" +
        "Data Analysis with Python: NumPy arrays; Pandas Series and DataFrames; Data cleaning; Handling missing values; Merging and grouping; Exploratory data analysis; Matplotlib; Seaborn.\n" +
        "Power BI: Data import and transformation with Power Query; Data modeling and relationships; DAX measures and calculated columns; Visuals, filters and slicers; Drill-through; Publishing and sharing reports.\n" +
        "Tableau: Connecting to data sources; Dimensions and measures; Charts and maps; Filters and parameters; Calculated fields; Dashboards; Data storytelling.\n" +
        "AI-Assisted Analytics with ChatGPT: Prompt engineering; Generating Excel formulas, SQL queries and Python code; Summarising insights; Validating AI output; Data privacy basics.\n" +
        "Capstone Project: Business problem understanding; Data collection and cleaning; SQL and Python analysis; Power BI or Tableau dashboard; Presenting insights and recommendations.";

    private static final String DATA_SCIENCE_ML_SUMMARY =
        "Koding Tree's Data Science with ML is a 150-hour industry-oriented program covering Python, statistics, SQL/MySQL, machine learning, artificial intelligence, Tableau, R, Big Data tools, MLOps and Azure, with real-time projects.";

    private static final String DATA_SCIENCE_ML_SYLLABUS =
        "Core Python: Variables and data types; Operators; Control flow; Lists, tuples, sets and dictionaries; Comprehensions; Functions and lambda; OOP concepts; Modules and packages; Exception and file handling.\n" +
        "Data Handling with Python: NumPy arrays; Pandas DataFrames; Data cleaning; Missing values and outliers; Merging and grouping; Exploratory data analysis; Matplotlib and Seaborn.\n" +
        "Statistics for Data Science: Descriptive statistics; Probability; Distributions; Sampling; Hypothesis testing; Correlation; Linear algebra basics.\n" +
        "SQL & MySQL: Relational database concepts; Constraints; DDL, DML and DQL; Aggregate functions; Joins; Subqueries; Window functions; Data extraction for analysis.\n" +
        "Machine Learning – Supervised: ML workflow; Train-test split; Linear and logistic regression; K-Nearest Neighbors; Naive Bayes; Decision trees; Random forest; Support vector machines; Boosting.\n" +
        "Machine Learning – Unsupervised & Tuning: K-Means and hierarchical clustering; PCA; Feature engineering; Evaluation metrics; Cross-validation; Overfitting and regularisation; Hyperparameter tuning.\n" +
        "Artificial Intelligence: AI concepts; Neural network basics; Activation functions and backpropagation; Introduction to deep learning; NLP basics; Introduction to computer vision.\n" +
        "Data Visualization with Tableau: Data connections; Charts and maps; Calculated fields; Filters and parameters; Interactive dashboards; Insight storytelling.\n" +
        "R Programming Basics: R syntax; Vectors, lists and data frames; Data import; Statistical computing; Visualization with ggplot2.\n" +
        "Big Data Tools: Big data concepts; Hadoop ecosystem overview; HDFS; Apache Spark; PySpark DataFrames; Hive basics.\n" +
        "MLOps: Git version control; Saving and serving models with APIs; Docker basics; Experiment tracking; CI/CD pipelines; Model monitoring.\n" +
        "Azure for Data & ML: Cloud fundamentals; Azure storage; Azure Machine Learning; Model training and deployment; Monitoring.\n" +
        "Capstone Project: Problem definition; Data preparation; Model building and evaluation; Deployment; Results presentation.";

    @Bean
    CommandLineRunner seedCourses(CourseRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                repo.save(new Course("java-full-stack-development-with-gen-ai", "Java Full Stack Development with Gen AI",
                    "Comprehensive Core Java training covering fundamentals, OOP principles, functional programming and concurrent application development.",
                    "150 Hours", "4+ Projects", "Placement",
                    "Java Programming fundamentals: Classes & Objects; Object Creation and Lifecycle; Stack vs Heap; Variables & Methods; Constructors; Static and Instance Blocks.\n" +
                    "Program Logic & Control Flow: Operators; Conditional Statements; Looping.\n" +
                    "Data Modeling: Arrays; Strings.\n" +
                    "Object Oriented Design: Inheritance; Encapsulation; Polymorphism; Abstraction.\n" +
                    "Exception Handling: Checked vs Unchecked Exceptions; Exception Propagation; Custom Exceptions.\n" +
                    "Collection Framework: List; Set; Queue; Map.\n" +
                    "Java 8 Features: Functional Interface; Lambda; Stream API.\n" +
                    "File Handling & Resource Management."));

                repo.save(new Course("python-full-stack-development-with-gen-ai", "Python Full Stack Development with Gen AI",
                    PYTHON_SUMMARY, "150 Hours", "4+ Projects", "Placement", PYTHON_SYLLABUS));

                repo.save(new Course("manual-testing-with-ai", "Manual Testing with AI",
                    "Software testing fundamentals, test design, defect lifecycle and SQL foundations.",
                    "150 Hours", "4+ Projects", "Placement",
                    "Software Development Life Cycle: Waterfall; Spiral; Prototype; V Model; Hybrid Model.\n" +
                    "Software Testing: White Box; Black Box; Functional; Integration; System; Acceptance; Smoke; Sanity; Exploratory; Compatibility; Performance; Reliability; Usability; Accessibility; Regression.\n" +
                    "Test Cases: Design Techniques; Formats; Execution; Review.\n" +
                    "STLC: Traceability Matrix; Test Execution Reports.\n" +
                    "Test Plan: Sections; Metrics.\n" +
                    "Defect Tracking: Defect Life Cycle; Status; Severity; Priority; Defect Reports.\n" +
                    "SQL: DBMS; RDBMS; Data Types; Constraints; DDL; DML; DQL; TCL; DCL; Joins; Subqueries; Functions."));

                repo.save(new Course("selenium-automation-testing", "Selenium Automation Testing",
                    "Java and Selenium training from programming fundamentals through automation frameworks.",
                    "150 Hours", "4+ Projects", "Placement",
                    "Java: JDK/JRE/JVM; Java setup; variables; arrays; operators; control flow; classes; objects; constructors; static and non-static members; overloading; inheritance; packages; access modifiers; overriding; polymorphism; abstraction; interfaces; typecasting; encapsulation; String; StringBuffer; exception handling.\n" +
                    "Selenium: WebDriver; Locators; XPath; WebElement; Checkpoints; Synchronization; Dropdowns; Keyboard and Mouse; Screenshots; Popups; Frames; Windows and Tabs.\n" +
                    "Framework: Page Object Model; Excel; TestNG; Annotations; Reporting; Assertions; DataProvider; Parallel Execution; Maven; GitHub; Jenkins; Hybrid Framework."));

                repo.save(new Course("playwright-with-ai", "Playwright with AI",
                    PLAYWRIGHT_SUMMARY, "150 Hours", "4+ Projects", "Placement", PLAYWRIGHT_SYLLABUS));

                repo.save(new Course("advanced-selenium-rest-assured-devops", "Advanced Selenium / Rest Assured with DevOps Tools",
                    "Advanced automation, API testing and DevOps tool integration.",
                    "150 Hours", "4+ Projects", "Placement",
                    "Advanced Selenium: CSV; JSON; Property Files; Advanced Excel; Database Handling; Listeners; Log4j; Extent Reports; Selenium Grid; Sauce Labs; AWS; Docker; Maven; Jenkins; JavaScript; Reflection API; Keyword and Hybrid Frameworks; Live Project Implementation.\n" +
                    "API Manual Testing: APIs; Web Services; SOAP and REST; CRUD; HTTP Methods; Browser Developer Tools; Request and Response Analysis; HTTP Status Codes; JSON.\n" +
                    "API Automation: Rest Assured; GET; Query and Path Parameters; Headers; JsonPath; Hamcrest; POST; PUT; PATCH; DELETE; Authentication; Serialization; Deserialization; POJO; Cucumber BDD; Maven; JUnit; Logging; Reporting."));

                repo.save(new Course("data-analytics", "Data Analytics",
                    DATA_ANALYTICS_SUMMARY, "150 Hours", "4+ Projects", "Placement", DATA_ANALYTICS_SYLLABUS));

                repo.save(new Course("data-science-with-ml", "Data Science with ML",
                    DATA_SCIENCE_ML_SUMMARY, "150 Hours", "4+ Projects", "Placement", DATA_SCIENCE_ML_SYLLABUS));
            } else {
                boolean hasDataAnalytics = false;
                boolean hasDataScience = false;

                // Ensure existing DB rows are updated to 150 Hours and syllabi are up to date
                for (Course c : repo.findAll()) {
                    boolean changed = false;
                    if (!"150 Hours".equals(c.getDuration())) {
                        c.setDuration("150 Hours");
                        changed = true;
                    }
                    if ("python-full-stack-development-with-gen-ai".equals(c.getSlug())) {
                        if (c.getSyllabus() == null || c.getSyllabus().contains("Detailed syllabus should be confirmed") || !c.getSyllabus().contains("Threadsmith:") || c.getSyllabus().contains("Module 1: Code Genesis")) {
                            c.setSummary(PYTHON_SUMMARY);
                            c.setSyllabus(PYTHON_SYLLABUS);
                            changed = true;
                        }
                    }
                    if ("playwright-with-ai".equals(c.getSlug())) {
                        if (c.getSyllabus() == null || c.getSyllabus().contains("Detailed syllabus should be confirmed") || !c.getSyllabus().contains("B149_AFW – Full Automation Framework") || c.getSyllabus().contains("(Day")) {
                            c.setSummary(PLAYWRIGHT_SUMMARY);
                            c.setSyllabus(PLAYWRIGHT_SYLLABUS);
                            changed = true;
                        }
                    }
                    if ("data-analytics".equals(c.getSlug())) {
                        hasDataAnalytics = true;
                        // replace only the previous default text, never edits made from the dashboard
                        if (c.getSyllabus() == null || c.getSyllabus().contains("Mock Interviews: Technical and HR")) {
                            c.setSummary(DATA_ANALYTICS_SUMMARY);
                            c.setSyllabus(DATA_ANALYTICS_SYLLABUS);
                            changed = true;
                        }
                    }
                    if ("data-science-with-ml".equals(c.getSlug())) {
                        hasDataScience = true;
                        // replace only the previous default text, never edits made from the dashboard
                        if (c.getSyllabus() == null || c.getSyllabus().contains("Mock Interviews: Technical and HR")) {
                            c.setSummary(DATA_SCIENCE_ML_SUMMARY);
                            c.setSyllabus(DATA_SCIENCE_ML_SYLLABUS);
                            changed = true;
                        }
                    }
                    if (changed) {
                        repo.save(c);
                    }
                }
                if (!hasDataAnalytics) {
                    repo.save(new Course("data-analytics", "Data Analytics",
                        DATA_ANALYTICS_SUMMARY, "150 Hours", "4+ Projects", "Placement", DATA_ANALYTICS_SYLLABUS));
                }
                if (!hasDataScience) {
                    repo.save(new Course("data-science-with-ml", "Data Science with ML",
                        DATA_SCIENCE_ML_SUMMARY, "150 Hours", "4+ Projects", "Placement", DATA_SCIENCE_ML_SYLLABUS));
                }
            }
        };
    }

    @Bean
    CommandLineRunner seedPlacements(PlacementRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                String[][] d = {
                    {"Mohan","Java Full Stack Developer","NTT Data","13 LPA","true"},
                    {"Laxman","Automation Tester","Stackpro","6 LPA","false"},
                    {"Raghu","Automation Tester","Capgemini","20 LPA","true"},
                    {"Ghouse","Automation Tester","TCS","4 LPA","false"},
                    {"Poorvi","Software Engineer","CTS","5.1 LPA","false"},
                    {"Sunil","QA Engineer","Wipro","3 LPA","false"},
                    {"Pramod","Automation Engineer","TCS","3.5 LPA","false"},
                    {"Vamshi","QA Engineer","IFocus Systec","2.5 LPA","false"},
                    {"Anirudh","Senior Engineer","Juspay","12.5 LPA","true"},
                    {"Raj Hans","Senior Automation","Reliance Jio","12 LPA","false"},
                    {"Dinesh","Automation Tester","LTIMindtree","9 LPA","false"},
                    {"Noor Ulla","Automation Tester","Accenture","16 LPA","true"}
                };
                int i = 0;
                for (String[] r : d) { repo.save(new Placement(r[0], r[1], r[2], r[3], Boolean.parseBoolean(r[4]), i * 10)); i++; }
            }
        };
    }

    /** Loads the trainers that used to be hard-coded in fragments.html, so nothing disappears from the site. */
    @Bean
    CommandLineRunner seedTrainers(TrainerRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                String[][] d = {
                    {"Mr. Sandeep","Selenium Automation Expert","16+ Yrs","IBM \u00B7 Dell \u00B7 Wipro \u00B7 GWG Tek Systems \u00B7 Capgemini","/img/trainers/sandeep.jpg"},
                    {"Ms. Shwetha","Trainer","","Software training & placement mentor","/img/trainers/shwetha.jpg"},
                    {"Ms. Ranjana","Java Expert","4+ Yrs","Robert Bosch \u00B7 CGI","/img/trainers/ranjana.jpg"},
                    {"Ms. Chaitra","Software Testing Expert","4+ Yrs","Micro Land \u00B7 Harman","/img/trainers/chaitra.jpg"},
                    {"Ms. Sowdeshwari","Java Full Stack Trainer","3+ Yrs","Tech Mahindra","/img/trainers/sowdeshwari.jpg"}
                };
                int i = 0;
                for (String[] r : d) { repo.save(new Trainer(r[0], r[1], r[2].isEmpty() ? null : r[2], r[3], r[4], Trainer.TRAINER, i * 10)); i++; }
            }
        };
    }
}