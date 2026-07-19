package com.edusched.service;

import com.edusched.dto.request.GenerateTimetableRequest;
import com.edusched.dto.response.*;
import com.edusched.entity.*;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.exception.TimetableGenerationException;
import com.edusched.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final WorkingHoursRepository workingHoursRepository;
    private final SectionRepository sectionRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;
    private final ClassroomRepository classroomRepository;
    private final ModelMapper modelMapper;

    private static final List<String> DEFAULT_DAYS =
            List.of("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    // ── Get All ──────────────────────────────────────────────────────────────────

    public List<TimetableResponse> getAll() {
        return timetableRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<TimetableResponse> getBySectionId(Long sectionId) {
        return timetableRepository.findBySectionId(sectionId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<TimetableResponse> getByTeacherId(Long teacherId) {
        return timetableRepository.findByTeacherId(teacherId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    // ── Generate ─────────────────────────────────────────────────────────────────

    @Transactional
    public List<TimetableResponse> generate(GenerateTimetableRequest request) {
        log.info("Starting timetable generation for section: {}", request.getSectionId());

        // 1. Load Section
        Section section = sectionRepository.findById(request.getSectionId())
                .orElseThrow(() -> new ResourceNotFoundException("Section", "id", request.getSectionId()));

        // 2. Load working hours config
        WorkingHours config = workingHoursRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new TimetableGenerationException(
                        "Working hours configuration not found. Please configure working hours first."));

        // 3. Generate / load time slots
        List<TimeSlot> allSlots = generateTimeSlots(config);

        // 4. Get lecture-only (non-break) slots
        List<TimeSlot> lectureSlots = allSlots.stream()
                .filter(s -> Boolean.FALSE.equals(s.getIsBreak()))
                .collect(Collectors.toList());

        if (lectureSlots.isEmpty()) {
            throw new TimetableGenerationException("No lecture slots could be generated from the working hours configuration.");
        }

        // 5. Determine working days
        List<String> workingDays = parseWorkingDays(config.getWorkingDays());

        // 6. Load subjects for this department/semester
        String semester = request.getSemester() != null ? request.getSemester() : section.getSemester();
        List<Subject> subjects = subjectRepository.findByDepartmentIdAndSemester(
                section.getDepartment().getId(), semester);

        if (subjects.isEmpty()) {
            // Fallback: all subjects in the department
            subjects = subjectRepository.findByDepartmentId(section.getDepartment().getId());
        }
        if (subjects.isEmpty()) {
            throw new TimetableGenerationException(
                    "No subjects found for department: " + section.getDepartment().getName() +
                    " and semester: " + semester);
        }

        // 7. Load all active teachers in this department
        List<Teacher> teachers = teacherRepository.findByDepartmentId(section.getDepartment().getId())
                .stream().filter(t -> "active".equalsIgnoreCase(t.getStatus())).collect(Collectors.toList());

        if (teachers.isEmpty()) {
            // Fallback: any active teacher
            teachers = teacherRepository.findByStatus("active");
        }
        if (teachers.isEmpty()) {
            throw new TimetableGenerationException("No active teachers found for timetable generation.");
        }

        // 8. Load classrooms
        List<Classroom> classrooms = classroomRepository.findAll();
        if (classrooms.isEmpty()) {
            throw new TimetableGenerationException("No classrooms found. Please add classrooms first.");
        }

        // 9. Delete existing timetable entries for this section
        timetableRepository.deleteBySectionId(section.getId());
        timetableRepository.flush();

        // 10. Run greedy assignment
        List<Timetable> generated = new ArrayList<>();
        // Track how many slots each subject still needs per week
        Map<Long, Integer> subjectRemainingSlots = new HashMap<>();
        for (Subject s : subjects) {
            subjectRemainingSlots.put(s.getId(), s.getWeeklyHours());
        }

        // Track lectures per teacher per day: teacherId → day → count
        Map<Long, Map<String, Integer>> teacherDayCount = new HashMap<>();

        // Shuffle to avoid bias
        List<Subject> shuffledSubjects = new ArrayList<>(subjects);
        Collections.shuffle(shuffledSubjects);
        List<Teacher> shuffledTeachers = new ArrayList<>(teachers);
        Collections.shuffle(shuffledTeachers);

        for (String day : workingDays) {
            for (TimeSlot slot : lectureSlots) {
                // Skip if section already has something in this slot+day
                if (timetableRepository.existsBySectionIdAndDayAndTimeSlotId(
                        section.getId(), day, slot.getId())) {
                    continue;
                }

                // Find a subject that still needs slots
                Subject assignedSubject = null;
                for (Subject subject : shuffledSubjects) {
                    if (subjectRemainingSlots.getOrDefault(subject.getId(), 0) > 0) {
                        assignedSubject = subject;
                        break;
                    }
                }
                if (assignedSubject == null) break; // all subjects fulfilled

                // Find an available teacher
                Teacher assignedTeacher = findAvailableTeacher(
                        shuffledTeachers, day, slot.getId(), teacherDayCount);
                if (assignedTeacher == null) {
                    log.warn("No available teacher for day={}, slot={}", day, slot.getStartTime());
                    continue;
                }

                // Find an available classroom
                Classroom assignedRoom = findAvailableClassroom(classrooms, day, slot.getId());
                if (assignedRoom == null) {
                    log.warn("No available classroom for day={}, slot={}", day, slot.getStartTime());
                    continue;
                }

                // Create and save timetable entry
                Timetable entry = Timetable.builder()
                        .teacher(assignedTeacher)
                        .subject(assignedSubject)
                        .classroom(assignedRoom)
                        .section(section)
                        .timeSlot(slot)
                        .day(day)
                        .semester(semester)
                        .academicYear(request.getAcademicYear() != null
                                ? request.getAcademicYear() : getCurrentAcademicYear())
                        .build();

                try {
                    generated.add(timetableRepository.save(entry));
                    // Update counters
                    subjectRemainingSlots.merge(assignedSubject.getId(), -1, Integer::sum);
                    teacherDayCount
                            .computeIfAbsent(assignedTeacher.getId(), k -> new HashMap<>())
                            .merge(day, 1, Integer::sum);
                    // Rotate subject list for variety
                    Collections.rotate(shuffledSubjects, -1);
                } catch (Exception e) {
                    log.error("Failed to save timetable entry: {}", e.getMessage());
                }
            }
        }

        log.info("Timetable generation complete. Total entries: {}", generated.size());

        if (generated.isEmpty()) {
            throw new TimetableGenerationException(
                    "Could not generate any timetable entries. Check teacher availability and working hours.");
        }

        return generated.stream().map(this::toResponse).collect(Collectors.toList());
    }

    // ── Helper: Generate Time Slots ──────────────────────────────────────────────

    @Transactional
    protected List<TimeSlot> generateTimeSlots(WorkingHours config) {
        // Clear old slots and regenerate
        timeSlotRepository.deleteAll();
        timeSlotRepository.flush();

        LocalTime start = LocalTime.parse(config.getStartTime(), TIME_FMT);
        LocalTime end = LocalTime.parse(config.getEndTime(), TIME_FMT);
        int duration = config.getLectureDuration();

        LocalTime lunchStart = config.getLunchStart() != null
                ? LocalTime.parse(config.getLunchStart(), TIME_FMT) : null;
        LocalTime lunchEnd = config.getLunchEnd() != null
                ? LocalTime.parse(config.getLunchEnd(), TIME_FMT) : null;
        LocalTime teaStart = config.getTeaBreakStart() != null
                ? LocalTime.parse(config.getTeaBreakStart(), TIME_FMT) : null;
        LocalTime teaEnd = config.getTeaBreakEnd() != null
                ? LocalTime.parse(config.getTeaBreakEnd(), TIME_FMT) : null;

        List<TimeSlot> slots = new ArrayList<>();
        LocalTime current = start;
        int order = 1;

        while (current.isBefore(end)) {
            LocalTime slotEnd = current.plusMinutes(duration);

            // Check tea break
            if (teaStart != null && !current.isBefore(teaStart) && current.isBefore(teaEnd)) {
                TimeSlot breakSlot = TimeSlot.builder()
                        .startTime(teaStart.format(TIME_FMT))
                        .endTime(teaEnd.format(TIME_FMT))
                        .slotOrder(order++)
                        .isBreak(true)
                        .breakLabel("TEA BREAK")
                        .build();
                slots.add(timeSlotRepository.save(breakSlot));
                current = teaEnd;
                continue;
            }

            // Check lunch break
            if (lunchStart != null && !current.isBefore(lunchStart) && current.isBefore(lunchEnd)) {
                TimeSlot breakSlot = TimeSlot.builder()
                        .startTime(lunchStart.format(TIME_FMT))
                        .endTime(lunchEnd.format(TIME_FMT))
                        .slotOrder(order++)
                        .isBreak(true)
                        .breakLabel("LUNCH INTERVAL")
                        .build();
                slots.add(timeSlotRepository.save(breakSlot));
                current = lunchEnd;
                continue;
            }

            if (!slotEnd.isAfter(end)) {
                TimeSlot slot = TimeSlot.builder()
                        .startTime(current.format(TIME_FMT))
                        .endTime(slotEnd.format(TIME_FMT))
                        .slotOrder(order++)
                        .isBreak(false)
                        .build();
                slots.add(timeSlotRepository.save(slot));
            }
            current = slotEnd;
        }

        return slots;
    }

    // ── Helper: Find Available Teacher ───────────────────────────────────────────

    private Teacher findAvailableTeacher(
            List<Teacher> teachers, String day, Long slotId,
            Map<Long, Map<String, Integer>> teacherDayCount) {

        for (Teacher teacher : teachers) {
            // Check max lectures per day
            int todayCount = teacherDayCount
                    .getOrDefault(teacher.getId(), Collections.emptyMap())
                    .getOrDefault(day, 0);
            int maxPerDay = teacher.getMaxLecturesPerDay() != null ? teacher.getMaxLecturesPerDay() : 4;
            if (todayCount >= maxPerDay) continue;

            // Check teacher not already booked
            if (timetableRepository.existsByTeacherIdAndDayAndTimeSlotId(teacher.getId(), day, slotId)) {
                continue;
            }

            return teacher;
        }
        return null;
    }

    // ── Helper: Find Available Classroom ─────────────────────────────────────────

    private Classroom findAvailableClassroom(List<Classroom> classrooms, String day, Long slotId) {
        for (Classroom room : classrooms) {
            if (!timetableRepository.existsByClassroomIdAndDayAndTimeSlotId(room.getId(), day, slotId)) {
                return room;
            }
        }
        return null;
    }

    // ── Helper: Parse Working Days ────────────────────────────────────────────────

    private List<String> parseWorkingDays(String workingDaysJson) {
        if (workingDaysJson == null || workingDaysJson.isBlank()) return DEFAULT_DAYS;
        try {
            // Simple parse: remove brackets and quotes, split by comma
            String cleaned = workingDaysJson.replaceAll("[\\[\\]\"]", "").trim();
            return Arrays.stream(cleaned.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.warn("Could not parse working days, using defaults: {}", e.getMessage());
            return DEFAULT_DAYS;
        }
    }

    private String getCurrentAcademicYear() {
        int year = java.time.Year.now().getValue();
        return year + "-" + (year + 1);
    }

    // ── Map to Response ───────────────────────────────────────────────────────────

    private TimetableResponse toResponse(Timetable t) {
        TimetableResponse resp = new TimetableResponse();
        resp.setId(t.getId());
        resp.setDay(t.getDay());
        resp.setSemester(t.getSemester());
        resp.setAcademicYear(t.getAcademicYear());
        if (t.getTimeSlot() != null)
            resp.setTimeSlot(modelMapper.map(t.getTimeSlot(), TimeSlotResponse.class));
        if (t.getTeacher() != null)
            resp.setTeacher(modelMapper.map(t.getTeacher(), TeacherResponse.class));
        if (t.getSubject() != null)
            resp.setSubject(modelMapper.map(t.getSubject(), SubjectResponse.class));
        if (t.getClassroom() != null)
            resp.setClassroom(modelMapper.map(t.getClassroom(), ClassroomResponse.class));
        if (t.getSection() != null)
            resp.setSection(modelMapper.map(t.getSection(), SectionResponse.class));
        return resp;
    }
}
