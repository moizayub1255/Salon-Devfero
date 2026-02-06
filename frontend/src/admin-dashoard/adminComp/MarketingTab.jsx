import React, { useState } from "react";
import "./MarketingTab.css";
import { THEME } from "../../config/theme";

const defaultSocialMediaLinks = [
  {
    name: "Facebook",
    url: "https://www.facebook.com/",
    icon: "fab fa-facebook-f",
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/",
    icon: "fab fa-instagram",
  },
  {
    name: "Twitter",
    url: "https://www.twitter.com/",
    icon: "fab fa-twitter",
  },
  {
    name: "LinkedIn",
    url: "https://www.linkedin.com/",
    icon: "fab fa-linkedin-in",
  },
  {
    name: "YouTube",
    url: "https://www.youtube.com/",
    icon: "fab fa-youtube",
  },
];

const MarketingTab = () => {
  const [socialMediaLinks, setSocialMediaLinks] = useState(
    defaultSocialMediaLinks,
  );
  const [newName, setNewName] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newIcon, setNewIcon] = useState("");
  const [error, setError] = useState("");
  const [menuOpenIdx, setMenuOpenIdx] = useState(null);

  const handleDelete = (idx) => {
    setSocialMediaLinks(socialMediaLinks.filter((_, i) => i !== idx));
    setMenuOpenIdx(null);
  };

  const handleAddSocial = (e) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) {
      setError("Please enter both name and link.");
      return;
    }
    // Try to guess icon class from name, fallback to link icon
    let iconClass = newIcon.trim() || `fas fa-link`;
    if (!newIcon.trim()) {
      const nameLower = newName.trim().toLowerCase();
      if (nameLower.includes("facebook")) iconClass = "fab fa-facebook-f";
      else if (nameLower.includes("instagram")) iconClass = "fab fa-instagram";
      else if (nameLower.includes("twitter")) iconClass = "fab fa-twitter";
      else if (nameLower.includes("linkedin")) iconClass = "fab fa-linkedin-in";
      else if (nameLower.includes("youtube")) iconClass = "fab fa-youtube";
      else if (nameLower.includes("tiktok")) iconClass = "fab fa-tiktok";
      else if (nameLower.includes("pinterest"))
        iconClass = "fab fa-pinterest-p";
      else if (nameLower.includes("snapchat"))
        iconClass = "fab fa-snapchat-ghost";
      else if (nameLower.includes("whatsapp")) iconClass = "fab fa-whatsapp";
      else if (nameLower.includes("telegram"))
        iconClass = "fab fa-telegram-plane";
    }
    setSocialMediaLinks([
      ...socialMediaLinks,
      {
        name: newName.trim(),
        url: newUrl.trim(),
        icon: iconClass,
      },
    ]);
    setNewName("");
    setNewUrl("");
    setNewIcon("");
    setError("");
  };

  return (
    <div
      className="marketing-tab-container beautiful-marketing-bg"
      style={{
        "--admin-bg": THEME.ADMIN_TAB_BG,
        "--admin-btn": THEME.ADMIN_BUTTON_COLOR,
      }}
    >
      <div className="marketing-header">
        <h2>Marketing & Social Media</h2>
        <p className="marketing-subtitle">
          Connect your business with the world!
          <br />
          Click any platform below to visit your social media page.
        </p>
      </div>
      <div className="social-media-grid">
        {socialMediaLinks.map((media, idx) => (
          <div key={media.name + idx} className="social-btn-wrapper">
            <div
              className={`social-btn social-btn-${media.name.toLowerCase()}`}
              title={media.name}
            >
              <span className="icon-circle">
                <i className={media.icon}></i>
                <i></i>
              </span>
              <span className="social-label">{media.name}</span>
              <a
                href={media.url}
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn-link-overlay"
                tabIndex={-1}
                aria-label={`Go to ${media.name}`}
              />
              <button
                className="social-btn-menu"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpenIdx(menuOpenIdx === idx ? null : idx);
                }}
                aria-label="More options"
              >
                <span className="three-dots">&#8942;</span>
              </button>
              {menuOpenIdx === idx && (
                <div className="social-btn-dropdown">
                  <button
                    className="delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(idx);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <form
        className="add-social-form"
        onSubmit={handleAddSocial}
        autoComplete="off"
      >
        <h3>Add More Social Media</h3>
        <div className="add-social-fields">
          <input
            type="text"
            placeholder="Platform Name (e.g. TikTok)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="add-social-input"
          />
          <input
            type="url"
            placeholder="Platform Link (https://...)"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            className="add-social-input"
          />
          {/* <input
            type="text"
            placeholder="FontAwesome Icon Class (optional)"
            value={newIcon}
            onChange={(e) => setNewIcon(e.target.value)}
            className="add-social-input"
          /> */}
          <button type="submit" className="add-social-btn">
            Add
          </button>
        </div>
        {error && <div className="add-social-error">{error}</div>}
      </form>
    </div>
  );
};

export default MarketingTab;
