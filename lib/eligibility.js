function normalizeDegreeLevel(value) {
  const normalized = String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "");

  if (["bachelor", "bachelors", "bs"].includes(normalized)) {
    return "bs";
  }

  if (["master", "masters", "ms"].includes(normalized)) {
    return "ms";
  }

  return normalized;
}

function evaluateRequirement(profile, requirement) {
  const req = requirement.req_type;
  const reqValue = requirement.req_value ?? "";
  const expected = String(reqValue).trim();
  const profileValue = (value) => String(value ?? "").trim();

  switch (req) {
    case "min_cgpa": {
      if (profile.cgpa === null || profile.cgpa === undefined || profile.cgpa === "") {
        return { met: false, note: "Add your CGPA to your profile" };
      }

      const actual = Number(profile.cgpa);
      const minimum = Number(reqValue);
      const met = Number.isFinite(actual) && Number.isFinite(minimum) && actual >= minimum;

      return {
        met,
        note: met
          ? `Meets minimum CGPA of ${expected}`
          : expected
            ? `Need ${expected}, you have ${profile.cgpa}`
            : "No minimum CGPA was specified",
      };
    }
    case "degree_level": {
      if (!profile.education_level) {
        return { met: false, note: "Add your education level to your profile" };
      }

      const met =
        normalizeDegreeLevel(profile.education_level) ===
        normalizeDegreeLevel(reqValue);
      return {
        met,
        note: met
          ? `Education level matches ${expected}`
          : `Requires ${expected}; your education level is ${profile.education_level}`,
      };
    }
    case "field_of_study": {
      if (expected.toLowerCase() === "all") {
        return { met: true, note: "Open to all fields of study" };
      }

      if (!expected) {
        return { met: false, note: "No field of study was specified" };
      }

      if (!profile.major) {
        return { met: false, note: "Add your field of study to your profile" };
      }

      const major = profileValue(profile.major).toLowerCase();
      const field = expected.toLowerCase();
      const met = major.includes(field) || field.includes(major);
      return {
        met,
        note: met
          ? `Your field of study matches ${expected}`
          : `Requires ${expected}; your field of study is ${profile.major}`,
      };
    }
    case "skill": {
      const skills = Array.isArray(profile.skills) ? profile.skills : [];
      const met = Boolean(expected) && skills.some(
        (skill) => profileValue(skill).toLowerCase() === expected.toLowerCase(),
      );
      return {
        met,
        note: met ? `Skill found: ${expected}` : `Add the ${expected} skill to your profile`,
      };
    }
    case "nationality": {
      const met =
        Boolean(expected) &&
        Boolean(profile.country) &&
        profileValue(profile.country).toLowerCase() === expected.toLowerCase();
      return {
        met,
        note: met
          ? `Country matches ${expected}`
          : `Requires ${expected}; your country is ${profile.country || "not provided"}`,
      };
    }
    case "language":
    case "max_age":
    case "document":
    case "experience":
    case "other":
    default:
      return {
        met: null,
        note: requirement.description || `Manual check required: ${expected || req}`,
      };
  }
}

export function checkEligibility(profile = {}, requirements = []) {
  const reasons = requirements.map((requirement) => {
    const { met, note } = evaluateRequirement(profile, requirement);

    return {
      req: requirement.req_type,
      req_value: requirement.req_value,
      met,
      mandatory: Boolean(requirement.is_mandatory),
      note,
    };
  });

  const checkable = reasons.filter((reason) => reason.met !== null);
  const metCount = checkable.filter((reason) => reason.met).length;
  const matchScore = checkable.length
    ? Math.round((metCount / checkable.length) * 10000) / 100
    : 100;
  const hasMandatoryFailure = reasons.some(
    (reason) => reason.mandatory && reason.met === false,
  );
  const hasUnresolvedChecks = reasons.some(
    (reason) => reason.met === null || reason.met === false,
  );

  return {
    status: hasMandatoryFailure
      ? "not_qualify"
      : hasUnresolvedChecks
        ? "partial"
        : "qualify",
    match_score: matchScore,
    reasons,
    note: reasons.length ? null : "No specific requirements listed",
  };
}
