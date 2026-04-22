import React, { useState, useEffect, useContext, useRef } from 'react';
import api from '../../api/axios';
import AuthContext from '../../context/AuthContext';
import { Printer, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Results = () => {
    const { user } = useContext(AuthContext);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState(null);

    useEffect(() => {
        fetchResults();
    }, []);

    const fetchResults = async () => {
        try {
            const { data } = await api.get('/results');
            setResults(data);
        } catch (error) {
            console.error('Error fetching results');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = (resultId) => {
        // Logic to print specific result
        // For simplicity, we can open a new window or use CSS print media
        // Here we'll toggle a print class or use window.print tailored for the expanded item
        window.print();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center no-print">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Exam Results</h2>
                    <p className="text-sm text-gray-500">View and print student marksheets</p>
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="text-center py-10 text-gray-500">Loading results...</div>
                ) : results.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                        No results available yet.
                    </div>
                ) : (
                    results.map(result => (
                        <div key={result.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden result-card">
                            <div
                                className="p-6 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                                onClick={() => setExpandedId(expandedId === result.id ? null : result.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                                        <FileText size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-lg">{result.examSession}</h3>
                                        <p className="text-sm text-gray-500">Generated: {new Date(result.generatedDate).toLocaleDateString()}</p>
                                        {(user.role === 'admin' || user.role === 'teacher') && (
                                            <p className="text-xs text-blue-600 font-medium mt-1">
                                                Student: {result.student?.name}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handlePrint(result.id); }}
                                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors no-print"
                                        title="Print Marksheet"
                                    >
                                        <Printer size={20} />
                                    </button>
                                    {expandedId === result.id ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
                                </div>
                            </div>

                            <AnimatePresence>
                                {expandedId === result.id && (
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: 'auto' }}
                                        exit={{ height: 0 }}
                                        className="overflow-hidden bg-gray-50 border-t border-gray-100"
                                    >
                                        <div className="p-6 printable-area">
                                            <div className="bg-white p-8 rounded-lg shadow-sm border border-gray-200 printable-content">
                                                <div className="text-center mb-6 border-b pb-4">
                                                    <h1 className="text-2xl font-bold text-gray-900">Madrasa Momina</h1>
                                                    <p className="text-gray-500">Official Marksheet - {result.examSession}</p>
                                                </div>

                                                <div className="flex justify-between mb-8 text-sm">
                                                    <div>
                                                        <p className="text-gray-500">Student Name</p>
                                                        <p className="font-bold text-lg">{result.student?.name || user.name}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-gray-500">Date</p>
                                                        <p className="font-bold">{new Date().toLocaleDateString()}</p>
                                                    </div>
                                                </div>

                                                <table className="w-full mb-8 border-collapse">
                                                    <thead>
                                                        <tr className="bg-gray-100">
                                                            <th className="border p-3 text-left font-semibold">Subject</th>
                                                            <th className="border p-3 text-center font-semibold">Total Marks</th>
                                                            <th className="border p-3 text-center font-semibold">Obtained Marks</th>
                                                            <th className="border p-3 text-center font-semibold">Grade</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {result.subjects.map((subj, index) => {
                                                            const percentage = (subj.obtainedMarks / subj.totalMarks) * 100;
                                                            let grade = 'F';
                                                            if (percentage >= 90) grade = 'A+';
                                                            else if (percentage >= 80) grade = 'A';
                                                            else if (percentage >= 70) grade = 'B';
                                                            else if (percentage >= 60) grade = 'C';
                                                            else if (percentage >= 50) grade = 'D';

                                                            return (
                                                                <tr key={index}>
                                                                    <td className="border p-3">{subj.name}</td>
                                                                    <td className="border p-3 text-center">{subj.totalMarks}</td>
                                                                    <td className="border p-3 text-center font-bold">{subj.obtainedMarks}</td>
                                                                    <td className="border p-3 text-center font-medium">{grade}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                    <tfoot>
                                                        <tr className="bg-gray-50 font-bold">
                                                            <td className="border p-3">Total</td>
                                                            <td className="border p-3 text-center">
                                                                {result.subjects.reduce((acc, curr) => acc + Number(curr.totalMarks), 0)}
                                                            </td>
                                                            <td className="border p-3 text-center text-blue-600">
                                                                {result.subjects.reduce((acc, curr) => acc + Number(curr.obtainedMarks), 0)}
                                                            </td>
                                                            <td className="border p-3"></td>
                                                        </tr>
                                                    </tfoot>
                                                </table>

                                                <div className="mt-12 flex justify-between pt-8 border-t border-gray-200">
                                                    <div className="text-center">
                                                        <div className="w-32 border-b border-gray-400 mb-2"></div>
                                                        <p className="text-xs text-gray-500">Class Teacher Signature</p>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="w-32 border-b border-gray-400 mb-2"></div>
                                                        <p className="text-xs text-gray-500">Principal Signature</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    ))
                )}
            </div>

            <style>{`
                @media print {
                    @page { margin: 0; }
                    body { background: white; }
                    .no-print, .sidebar, .header { display: none !important; }
                    .printable-area { display: block !important; height: auto !important; opacity: 1 !important; visibility: visible !important; }
                    .result-card { border: none !important; shadow: none !important; }
                    .printable-content { border: none !important; shadow: none !important; padding: 0 !important; }
                    /* Hide other result cards when printing one? Hard without modal. Current CSS prints all expanded. */
                }
            `}</style>
        </div>
    );
};

export default Results;
