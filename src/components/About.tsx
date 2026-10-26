import "./styles/About.css";

const About = () => {
  return (
    <div className="about-section" id="about">
      <div className="about-me">
        <h3 className="title">About Me</h3>
        <p className="para">
          I build things people actually enjoy using. Smooth interfaces, smart
          assistants that stay out of the way — I care about why the code exists,
          not just that it runs. 5 shipped products, from fast websites to
          practical AI. Right now I'm building{" "}
          <a
            href="https://aqinode.click"
            target="_blank"
            rel="noreferrer"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            AqiNode
          </a>{" "}
          — a platform for testing AI ideas in production and turning them into
          useful products.
        </p>
      </div>
    </div>
  );
};

export default About;
