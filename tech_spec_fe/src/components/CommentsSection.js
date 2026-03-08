import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const CommentsSection = ({ specSectionUid }) => {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [newOwner, setNewOwner] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const { isDark } = useTheme();

  useEffect(() => {
    fetchComments();
  }, [specSectionUid]);

  const fetchComments = async () => {
    try {
      const response = await apiService.getComments(specSectionUid);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !newOwner.trim()) return;

    setSubmitting(true);
    try {
      await apiService.addComment(specSectionUid, {
        comment_owner: newOwner,
        text: newComment
      });
      setNewComment('');
      setNewOwner('');
      fetchComments();
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{
      ...styles.center,
      color: isDark ? '#AAAAAA' : '#666666'
    }}>Loading comments...</div>;
  }

  const containerStyle = {
    ...styles.container,
    backgroundColor: isDark ? '#2a2a2a' : '#F5F5F5'
  };

  const titleStyle = {
    ...styles.title,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const formStyle = {
    ...styles.form,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
    border: '1px solid ' + (isDark ? '#333333' : '#CCCCCC')
  };

  const inputStyle = {
    ...styles.input,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const textareaStyle = {
    ...styles.textarea,
    backgroundColor: isDark ? '#2a2a2a' : '#FFFFFF',
    color: isDark ? '#FFFFFF' : '#000000',
    border: '1px solid ' + (isDark ? '#555555' : '#000000')
  };

  const commentStyle = {
    ...styles.comment,
    backgroundColor: isDark ? '#1a1a1a' : '#FFFFFF',
    border: '1px solid ' + (isDark ? '#333333' : '#CCCCCC')
  };

  const commentTextStyle = {
    ...styles.commentText,
    color: isDark ? '#FFFFFF' : '#000000'
  };

  const emptyStyle = {
    ...styles.empty,
    color: isDark ? '#AAAAAA' : '#666666'
  };

  return (
    <div style={containerStyle}>
      <h3 style={titleStyle}>Comments</h3>

      <form onSubmit={handleSubmitComment} style={formStyle}>
        <div style={styles.row}>
          <input
            placeholder="Department/Owner"
            value={newOwner}
            onChange={(e) => setNewOwner(e.target.value)}
            style={inputStyle}
            required
          />
        </div>
        <div style={styles.row}>
          <textarea
            placeholder="Add a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            style={textareaStyle}
            rows={3}
            required
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !newComment.trim() || !newOwner.trim()}
          style={submitting || !newComment.trim() || !newOwner.trim() ? styles.buttonDisabled : styles.button}
        >
          {submitting ? 'Posting...' : 'Post Comment'}
        </button>
      </form>

      {comments.length === 0 ? (
        <div style={emptyStyle}>No comments yet</div>
      ) : (
        <div style={styles.commentsList}>
          {comments.map((comment) => (
            <div key={comment.uid} style={commentStyle}>
              <div style={styles.commentHeader}>
                <span style={styles.owner}>{comment.comment_owner}</span>
                <span style={styles.username}>({comment.username})</span>
                <span style={styles.date}>
                  {new Date(comment.date).toLocaleString()}
                </span>
              </div>
              <div style={commentTextStyle}>{comment.text}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '16px',
    borderRadius: '4px'
  },
  title: {
    fontSize: '18px',
    margin: '0 0 16px 0'
  },
  form: {
    padding: '16px',
    borderRadius: '4px',
    marginBottom: '16px'
  },
  row: {
    marginBottom: '12px'
  },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none'
  },
  textarea: {
    width: '100%',
    padding: '10px',
    borderRadius: '4px',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical'
  },
  button: {
    backgroundColor: '#FF6600',
    color: '#FFFFFF',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer'
  },
  buttonDisabled: {
    backgroundColor: '#CCCCCC',
    color: '#666666',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'not-allowed'
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  comment: {
    padding: '12px',
    borderRadius: '4px'
  },
  commentHeader: {
    display: 'flex',
    gap: '8px',
    marginBottom: '8px',
    fontSize: '12px',
    color: '#666666',
    flexWrap: 'wrap'
  },
  owner: {
    color: '#FF6600',
    fontWeight: 'bold'
  },
  username: {
    color: '#666666'
  },
  date: {
    marginLeft: 'auto',
    color: '#999999'
  },
  commentText: {
    fontSize: '14px',
    whiteSpace: 'pre-wrap'
  },
  empty: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '14px'
  },
  center: {
    textAlign: 'center',
    padding: '20px',
    fontSize: '14px'
  }
};

export default CommentsSection;
