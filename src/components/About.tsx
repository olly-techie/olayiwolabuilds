import "./styles/About.css";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          I build things people actually enjoy using. Clean interfaces,
          assistants that stay out of the way, and code that solves a real
          problem instead of just running. I've shipped 5 products, from fast
          websites to practical AI, all built on Linux, my daily driver. I reach
          for TypeScript, Go, PHP or Bash depending on the job. Right now I'm
          building{" "}
          <a
            href="https://aqinode.com.ng"
            target="_blank"
            rel="noreferrer"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            Aqinode
          </a>
          , a platform for testing AI ideas in production and turning the good
          ones into useful products.
        </p>
      </div>
    </div>
  );
};

export default About;
