import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br /> experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Founder</h4>
                <h5>Aqinode</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Building Aqinode, a platform for testing AI ideas in production
              and turning them into useful products. Practical AI, live at
              aqinode.com.ng.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Software Engineer</h4>
                <h5>AI Products · Remote</h5>
              </div>
              <h3>Recent</h3>
            </div>
            <p>
              5 shipped products: Lyrics-TUI (Python TUI with synced ASCII
              lyrics), Kayla (voice assistant with realtime speech and local
              memory), LANShare (local-WiFi file drop), Vibe Checker (AI output
              quality analytics), and Syncro (wireless screen mirroring, one
              Bash script).
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Full-Stack</h4>
                <h5>Web &amp; Integrations</h5>
              </div>
              <h3>Ongoing</h3>
            </div>
            <p>
              Fast, responsive sites that hit 90+ Lighthouse without bloat,
              plus practical LLM features wired into real workflows. I work
              mostly with TypeScript, Go, Bash, Node, PHP, Groq and other LLM
              APIs, and I take ideas from first sketch to production without the
              drama. My daily driver is Linux.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
