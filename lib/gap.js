function normalizeDegree(value) {
  const normalized = String(value ?? "").trim().toLowerCase();
  if (["bachelor's", "bachelors", "bs"].includes(normalized)) return "bs";
  if (["master's", "masters", "ms"].includes(normalized)) return "ms";
  return normalized;
}

function itemFor(requirement, note) {
  return {
    req_type: requirement.req_type,
    req_value: requirement.req_value,
    description: requirement.description,
    is_mandatory: requirement.is_mandatory,
    note,
  };
}

export function analyzeGaps(profile, requirements) {
  const missing = [];
  const manual = [];

  for (const requirement of requirements) {
    const value = String(requirement.req_value ?? "").trim();
    const normalizedValue = value.toLowerCase();
    let note = null;

    switch (requirement.req_type) {
      case "min_cgpa": {
        const cgpa = profile.cgpa;
        const minimum = Number(value);
        if (
          cgpa === null ||
          cgpa === undefined ||
          String(cgpa).trim() === "" ||
          !Number.isFinite(Number(cgpa)) ||
          Number(cgpa) < minimum
        ) {
          note = cgpa === null || cgpa === undefined || String(cgpa).trim() === ""
            ? `Need CGPA ${value}, but your CGPA is not provided`
            : `Need CGPA ${value}, you have ${cgpa}`;
        }
        break;
      }
      case "degree_level":
        if (normalizeDegree(profile.education_level) !== normalizeDegree(value)) {
          note = `Need ${value} degree level, you have ${profile.education_level || "none provided"}`;
        }
        break;
      case "field_of_study": {
        const major = String(profile.major ?? "").trim().toLowerCase();
        if (
          normalizedValue !== "all" &&
          (!major ||
            (!major.includes(normalizedValue) && !normalizedValue.includes(major)))
        ) {
          note = `Need a major matching ${value}, you have ${profile.major || "none provided"}`;
        }
        break;
      }
      case "skill": {
        const skills = Array.isArray(profile.skills) ? profile.skills : [];
        if (
          !skills.some((skill) =>
            String(skill).toLowerCase().includes(normalizedValue),
          )
        ) {
          note = `Need the skill ${value}, which is not listed in your profile`;
        }
        break;
      }
      case "nationality":
        if (
          String(profile.country ?? "").trim().toLowerCase() !== normalizedValue
        ) {
          note = `Need country ${value}, you have ${profile.country || "none provided"}`;
        }
        break;
      case "language":
      case "max_age":
      case "document":
      case "experience":
      case "other":
        manual.push(itemFor(requirement, "Please verify manually"));
        break;
      default:
        manual.push(itemFor(requirement, "Please verify manually"));
        break;
    }

    if (note) {
      missing.push(itemFor(requirement, note));
    }
  }

  const mandatoryFirst = (left, right) =>
    Number(right.is_mandatory) - Number(left.is_mandatory);

  return {
    missing: missing.sort(mandatoryFirst),
    manual: manual.sort(mandatoryFirst),
  };
}

export function createImprovementStep(item) {
  const value = String(item.req_value ?? "").trim();
  const description = String(item.description ?? "").trim();
  const searchUrl = (query) =>
    `https://www.google.com/search?q=${encodeURIComponent(query)}`;

  switch (item.req_type) {
    case "min_cgpa":
      return { title: `Raise your CGPA to ${value}`, step_type: "other" };
    case "skill":
      return {
        title: `Learn ${value}`,
        step_type: "skill",
        resource_url: `https://www.coursera.org/search?query=${encodeURIComponent(value)}`,
      };
    case "language":
      return {
        title: `Prepare for ${value}`,
        step_type: "exam",
        resource_url: searchUrl(`Prepare for ${value}`),
      };
    case "document":
      return {
        title: `Prepare ${description || value || "the required document"}`,
        step_type: "document",
      };
    case "experience":
      return {
        title: description || `Build experience in ${value || "the required area"}`,
        step_type: "experience",
      };
    case "degree_level":
      return {
        title: `Work toward the required ${value} degree level`,
        step_type: "other",
      };
    case "field_of_study":
      return {
        title: `Pursue studies in ${value}`,
        step_type: "other",
      };
    case "nationality":
      return {
        title: `Verify the ${value} country requirement`,
        step_type: "other",
      };
    case "max_age":
    case "other":
    default:
      return {
        title: description || `Verify requirement: ${value || item.req_type}`,
        step_type: "other",
      };
  }
}
