"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteElection = exports.castVote = exports.importVoters = exports.permitVoters = exports.getElections = exports.createElection = exports.getElectionDetails = exports.addNewContestant = void 0;
const services_1 = require("../services");
const generateCustomError_1 = __importDefault(require("../utils/generateCustomError"));
/**
 * Handles uploading and creating a new contestant record.
 */
const addNewContestant = async (req, res, next) => {
    try {
        const { surname, firstName, post, manifesto, election_id } = req.body;
        const newContestant = await services_1.electionService.createContestant({
            surname,
            firstname: firstName,
            position: post,
            manifesto,
            picture: req.file?.path || "",
            election_id,
        });
        res.status(201).json({ message: "success", contestant: newContestant });
    }
    catch (error) {
        next(error);
    }
};
exports.addNewContestant = addNewContestant;
/**
 * Fetches election summary and user details.
 */
const getElectionDetails = async (req, res, next) => {
    try {
        const user = req.user;
        const summary = await services_1.electionService.getElectionSummary();
        res.json({
            electionData: summary,
            userId: user.user_id,
            username: user.username,
            role: user.role,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getElectionDetails = getElectionDetails;
const createElection = async (req, res, next) => {
    try {
        const { organizationId, name, mode = "demo" } = req.body;
        if (!organizationId || !name?.trim()) {
            (0, generateCustomError_1.default)("Organization and election name are required", 400);
            return;
        }
        const election = await services_1.electionService.createElection({
            organization_id: organizationId,
            name: name.trim(),
            mode,
        });
        res.status(201).json(election);
    }
    catch (error) {
        next(error);
    }
};
exports.createElection = createElection;
const getElections = async (req, res, next) => {
    try {
        const elections = await services_1.electionService.getElectionsByOrganization(req.params.organizationId);
        res.status(200).json(elections);
    }
    catch (error) {
        next(error);
    }
};
exports.getElections = getElections;
const permitVoters = async (req, res, next) => {
    try {
        const { electionId, emails } = req.body;
        if (!electionId || !Array.isArray(emails) || emails.length === 0) {
            (0, generateCustomError_1.default)("Election and at least one voter email are required", 400);
            return;
        }
        res.status(200).json({ electionId, permittedCount: emails.length });
    }
    catch (error) {
        next(error);
    }
};
exports.permitVoters = permitVoters;
const importVoters = async (req, res, next) => {
    try {
        if (!req.file) {
            (0, generateCustomError_1.default)("No voter file uploaded", 400);
            return;
        }
        res.status(200).json({
            electionId: req.body.electionId,
            fileName: req.file.originalname,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.importVoters = importVoters;
/**
 * Handles casting of votes by a user.
 */
const castVote = async (req, res, next) => {
    try {
        const { userId, contestantId, electionId, position } = req.body;
        if (![userId, contestantId, electionId, position].every(Boolean)) {
            res.status(400).json({ message: "malformed request" });
            return;
        }
        const { positionVotes, contestantVotes } = await services_1.electionService.castVote(userId, contestantId, position, electionId);
        res.json({ positionVotes, contestantVotes });
    }
    catch (error) {
        next(error);
    }
};
exports.castVote = castVote;
/**
 * Deletes all election data (admin only).
 */
const deleteElection = async (req, res, next) => {
    try {
        await services_1.electionService.clearElectionData();
        res.json({ message: "success" });
    }
    catch (error) {
        next(error);
    }
};
exports.deleteElection = deleteElection;
exports.default = {
    addNewContestant: exports.addNewContestant,
    getElectionDetails: exports.getElectionDetails,
    createElection: exports.createElection,
    getElections: exports.getElections,
    permitVoters: exports.permitVoters,
    importVoters: exports.importVoters,
    castVote: exports.castVote,
    deleteElection: exports.deleteElection,
};
