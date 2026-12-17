export const heroQuery = `
  *[_type == "heroSection"][0] {
    _id,
    badgeText,
    headline,
    subheadline,
    description,
    highlights[] {
      _key,
      top,
      bottom
    },
    ctaText,
    ctaLink,
    companyTagline,
    videoHeading,
    videoSubheading,
    videoEmbedUrl,
    "videoPoster": videoPoster.asset->url,
    "videoPreview": videoPreview.asset->url,
    videoLabel,
    videoDuration
  }
`;


export const testimonialsQuery = `
  *[_type == "testimonialsSection"][0] {
    _id,
    badgeText,
    heading,
    description,
    testimonials[] {
      _key,
      name,
      cameFrom,
      youtubeUrl,
      "thumbnail": thumbnail.asset->url,
      trainingLabel
    }
  }
`;

export const faqQuery = `
  *[_type == "faqSection"][0] {
    _id,
    badgeText,
    heading,
    faqs[] {
      _key,
      q,
      a
    }
  }
`;

export const audienceQuery = `
  *[_type == "audienceSection"][0] {
    _id,
    badgeText,
    heading,
    paths[] {
      _key,
      who,
      question,
      text,
    },
    ctaText,
    ctaLink
  }
`;

export const applyQuery = `
  *[_type == "applySection"][0] {
    _id,
    badgeText,
    heading,
    description,
    ctaText
  }
`;